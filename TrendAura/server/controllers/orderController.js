// backend/controllers/orderController.js

const { db } = require("../config/db");
const crypto = require("crypto");

// =====================================================
// HELPERS
// =====================================================

const getUserId = (req) =>
  Number(
    req.user?.id ??
    req.user?.user_id ??
    req.user?.userId
  );

const getProductId = (item) =>
  Number(
    item.product_id ??
    item.productId ??
    item.id
  );

const getQuantity = (item) =>
  Number(item.quantity);

const getColumns = async (connection, tableName) => {
  const [rows] = await connection.execute(
    `SHOW COLUMNS FROM \`${tableName}\``
  );

  return rows.map((row) => row.Field);
};

const insertDynamic = async (
  connection,
  tableName,
  columns,
  data
) => {
  const validData = {};

  for (const [column, value] of Object.entries(data)) {
    if (columns.includes(column) && value !== undefined) {
      validData[column] = value;
    }
  }

  const keys = Object.keys(validData);

  if (!keys.length) {
    throw new Error(`No valid columns found for ${tableName}`);
  }

  const columnNames = keys
    .map((column) => `\`${column}\``)
    .join(", ");

  const placeholders = keys.map(() => "?").join(", ");

  const values = keys.map((column) => validData[column]);

  const [result] = await connection.execute(
    `INSERT INTO \`${tableName}\`
     (${columnNames})
     VALUES (${placeholders})`,
    values
  );

  return result;
};

// =====================================================
// CREATE ORDER + REDUCE STOCK
// =====================================================

const createOrder = async (req, res) => {
  let connection;

  try {
    const userId = getUserId(req);

    const {
      customer,
      items,
      paymentMethod,
    } = req.body;

    // Validate cart
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    // Validate delivery details
    if (!customer?.address || !customer?.city) {
      return res.status(400).json({
        success: false,
        message: "Delivery address and city are required.",
      });
    }

    // Validate payment method
    if (!["cod", "online"].includes(paymentMethod)) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment method.",
      });
    }

    // Validate product IDs and quantities
    for (const item of items) {
      const productId = getProductId(item);
      const quantity = getQuantity(item);

      if (
        !Number.isInteger(productId) ||
        productId <= 0 ||
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity.",
        });
      }
    }

    connection = await db.getConnection();

    await connection.beginTransaction();

    let subtotal = 0;
    const verifiedItems = [];

    // ==========================================
    // VERIFY PRODUCTS AND LOCK STOCK
    // ==========================================

    for (const item of items) {
      const productId = getProductId(item);
      const quantity = getQuantity(item);

      let unitPrice;
      let availableStock;
      let weight = null;
      let variantId = null;

      // ==========================================
      // PRODUCT WITH VARIANT
      // ==========================================

      if (
        item.variant_id !== null &&
        item.variant_id !== undefined
      ) {
        variantId = Number(item.variant_id);

        if (
          !Number.isInteger(variantId) ||
          variantId <= 0
        ) {
          throw new Error("Invalid product variant.");
        }

        const [variants] = await connection.execute(
          `SELECT
             id,
             product_id,
             weight,
             price,
             discount_price,
             stock_quantity,
             status
           FROM product_variants
           WHERE id = ?
             AND product_id = ?
           FOR UPDATE`,
          [variantId, productId]
        );

        if (variants.length === 0) {
          throw new Error(
            "Selected product variant was not found."
          );
        }

        const variant = variants[0];

        if (variant.status !== "active") {
          throw new Error(
            "Selected product variant is unavailable."
          );
        }

        availableStock = Number(
          variant.stock_quantity || 0
        );

        weight = variant.weight;

        unitPrice =
          variant.discount_price !== null &&
          Number(variant.discount_price) > 0
            ? Number(variant.discount_price)
            : Number(variant.price);
      }

      // ==========================================
      // NORMAL PRODUCT WITHOUT VARIANT
      // ==========================================

      else {
        const [products] = await connection.execute(
          `SELECT
             product_id,
             name,
             price,
             discount_price,
             stock,
             status
           FROM products
           WHERE product_id = ?
           FOR UPDATE`,
          [productId]
        );

        if (products.length === 0) {
          throw new Error("Product not found.");
        }

        const product = products[0];

        if (product.status !== "active") {
          throw new Error(
            `${product.name} is not available.`
          );
        }

        availableStock = Number(product.stock || 0);

        unitPrice =
          product.discount_price !== null &&
          Number(product.discount_price) > 0
            ? Number(product.discount_price)
            : Number(product.price);
      }

      // Check available stock
      if (availableStock < quantity) {
        throw new Error(
          `Insufficient stock. Available: ${availableStock}`
        );
      }

      if (
        !Number.isFinite(unitPrice) ||
        unitPrice < 0
      ) {
        throw new Error("Invalid product price.");
      }

      const itemSubtotal = Number(
        (unitPrice * quantity).toFixed(2)
      );

      subtotal = Number(
        (subtotal + itemSubtotal).toFixed(2)
      );

      verifiedItems.push({
        productId,
        variantId,
        weight,
        quantity,
        unitPrice,
        itemSubtotal,
        previousStock: availableStock,
      });
    }

    // ==========================================
    // DELIVERY FEE
    // ==========================================

    const deliveryFee = subtotal >= 5000 ? 0 : 350;

    const total = Number(
      (subtotal + deliveryFee).toFixed(2)
    );

    // ==========================================
    // CREATE ORDER
    // ==========================================

    const orderNumber =
      `PT-${Date.now()}-${crypto.randomBytes(3)
        .toString("hex")
        .toUpperCase()}`;

    const paymentMethodDb =
      paymentMethod === "cod"
        ? "cash_on_delivery"
        : "online";

    const shippingAddress = String(
      customer.address
    ).trim();

    const shippingCity = String(
      customer.city
    ).trim();

    const postalCode = customer.postalCode
      ? String(customer.postalCode).trim()
      : null;

    const [orderResult] = await connection.execute(
      `INSERT INTO orders (
        user_id,
        order_number,
        subtotal,
        delivery_fee,
        total,
        payment_method,
        payment_status,
        order_status,
        shipping_address,
        shipping_city,
        shipping_postal_code
      )
      VALUES (?, ?, ?, ?, ?, ?, 'pending', 'pending', ?, ?, ?)`,
      [
        userId,
        orderNumber,
        subtotal,
        deliveryFee,
        total,
        paymentMethodDb,
        shippingAddress,
        shippingCity,
        postalCode,
      ]
    );

    const orderId = orderResult.insertId;

    // ==========================================
    // INSERT ORDER ITEMS AND UPDATE STOCK
    // ==========================================

    for (const item of verifiedItems) {
      // Insert order item
      await connection.execute(
        `INSERT INTO order_items (
          order_id,
          product_id,
          variant_id,
          weight,
          quantity,
          unit_price,
          subtotal
        )
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.productId,
          item.variantId,
          item.weight,
          item.quantity,
          item.unitPrice,
          item.itemSubtotal,
        ]
      );

      // ========================================
      // UPDATE VARIANT STOCK
      // ========================================

      if (item.variantId !== null) {
        const [updateResult] =
          await connection.execute(
            `UPDATE product_variants
             SET stock_quantity = stock_quantity - ?
             WHERE id = ?
               AND product_id = ?
               AND stock_quantity >= ?`,
            [
              item.quantity,
              item.variantId,
              item.productId,
              item.quantity,
            ]
          );

        if (updateResult.affectedRows !== 1) {
          throw new Error(
            "Unable to update variant stock."
          );
        }
      }

      // ========================================
      // UPDATE NORMAL PRODUCT STOCK
      // ========================================

      else {
        const [updateResult] =
          await connection.execute(
            `UPDATE products
             SET stock = stock - ?
             WHERE product_id = ?
               AND stock >= ?`,
            [
              item.quantity,
              item.productId,
              item.quantity,
            ]
          );

        if (updateResult.affectedRows !== 1) {
          throw new Error(
            "Unable to update product stock."
          );
        }
      }

      // ========================================
      // STOCK MOVEMENT LOG
      // ========================================

      // Log error ekak awath stock update rollback
      // wenna denne nathiwa best-effort widiyata log karanawa.
      try {
        const movementColumns = await getColumns(
          connection,
          "stock_movements"
        );

        await insertDynamic(
          connection,
          "stock_movements",
          movementColumns,
          {
            product_id: item.productId,
            variant_id: item.variantId,
            change_quantity: -item.quantity,
            quantity_change: -item.quantity,
            previous_quantity: item.previousStock,
            old_stock: item.previousStock,
            new_quantity: item.previousStock - item.quantity,
            new_stock: item.previousStock - item.quantity,
            reason: `Order ${orderNumber}`,
            admin_id: null,
            user_id: userId,
            order_id: orderId,
          }
        );
      } catch (movementError) {
        console.warn(
          "Stock updated, but stock movement log was skipped:",
          movementError.message
        );
      }
    }

    // ==========================================
    // COMMIT ORDER AND STOCK
    // ==========================================

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order: {
        id: orderId,
        order_number: orderNumber,
        subtotal,
        delivery_fee: deliveryFee,
        total,
        payment_method: paymentMethodDb,
        payment_status: "pending",
        order_status: "pending",
        items: verifiedItems,
      },
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("Create Order Error:", error);

    return res.status(400).json({
      success: false,
      message:
        error.message || "Unable to place order.",
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// =====================================================
// GET CUSTOMER ORDERS
// =====================================================

const getMyOrders = async (req, res) => {
  try {
    const userId = getUserId(req);

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({
        success: false,
        message: "Please login first.",
      });
    }

    const [orders] = await db.execute(
      `SELECT *
       FROM orders
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [userId]
    );

    if (!orders.length) {
      return res.json({
        success: true,
        totalOrders: 0,
        orders: [],
      });
    }

    const orderIds = orders.map((order) => order.id);
    const placeholders = orderIds.map(() => "?").join(",");

    const [items] = await db.execute(
      `SELECT
         oi.*,
         p.name AS product_name,
         p.image AS product_image
       FROM order_items oi
       LEFT JOIN products p
         ON p.product_id = oi.product_id
       WHERE oi.order_id IN (${placeholders})
       ORDER BY oi.id ASC`,
      orderIds
    );

    const formattedOrders = orders.map((order) => ({
      ...order,
      items: items.filter(
        (item) => Number(item.order_id) === Number(order.id)
      ),
    }));

    return res.json({
      success: true,
      totalOrders: formattedOrders.length,
      orders: formattedOrders,
    });

  } catch (error) {
    console.error("GET MY ORDERS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve orders.",
    });
  }
};

// =====================================================
// GET SINGLE ORDER
// =====================================================

const getOrderById = async (req, res) => {
  try {
    const userId = getUserId(req);
    const orderId = Number(req.params.id);

    if (!Number.isInteger(orderId) || orderId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const [orders] = await db.execute(
      `SELECT *
       FROM orders
       WHERE id = ? AND user_id = ?
       LIMIT 1`,
      [orderId, userId]
    );

    if (!orders.length) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const [items] = await db.execute(
      `SELECT
         oi.*,
         p.name AS product_name,
         p.image AS product_image
       FROM order_items oi
       LEFT JOIN products p
         ON p.product_id = oi.product_id
       WHERE oi.order_id = ?
       ORDER BY oi.id ASC`,
      [orderId]
    );

    return res.json({
      success: true,
      order: {
        ...orders[0],
        items,
      },
    });

  } catch (error) {
    console.error("GET ORDER DETAILS ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve order details.",
    });
  }
};

// =====================================================
// CUSTOMER CANCEL ORDER
// Pending orders only
// Restore stock once
// =====================================================

const cancelMyOrder = async (req, res) => {
  const orderId = Number(req.params.id);
  const userId = getUserId(req);

  let connection;

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID.",
    });
  }

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    const [orders] = await connection.execute(
      `SELECT id, order_number, order_status
       FROM orders
       WHERE id = ? AND user_id = ?
       FOR UPDATE`,
      [orderId, userId]
    );

    if (!orders.length) {
      await connection.rollback();

      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const order = orders[0];

    if (
      String(order.order_status).toLowerCase() !== "pending"
    ) {
      await connection.rollback();

      return res.status(400).json({
        success: false,
        message: "This order can no longer be cancelled.",
      });
    }

    const [items] = await connection.execute(
      `SELECT product_id, variant_id, SUM(quantity) AS quantity
       FROM order_items
       WHERE order_id = ?
       GROUP BY product_id, variant_id`,
      [orderId]
    );

    for (const item of items) {
      const productId = Number(item.product_id);
      const quantity = Number(item.quantity);

      const variantId =
        item.variant_id === null ||
        item.variant_id === undefined
          ? null
          : Number(item.variant_id);

      if (variantId !== null) {
        // Restore purchased variant stock
        await connection.execute(
          `UPDATE product_variants
           SET stock_quantity = stock_quantity + ?
           WHERE id = ?
             AND product_id = ?`,
          [quantity, variantId, productId]
        );
      } else {
        // Restore normal product stock
        await connection.execute(
          `UPDATE products
           SET stock = stock + ?
           WHERE product_id = ?`,
          [quantity, productId]
        );
      }
    }

    await connection.execute(
      `UPDATE orders
       SET order_status = 'cancelled'
       WHERE id = ? AND user_id = ?`,
      [orderId, userId]
    );

    await connection.commit();

    return res.json({
      success: true,
      message: "Order cancelled and stock restored.",
    });

  } catch (error) {
    if (connection) {
      await connection.rollback();
    }

    console.error("CANCEL ORDER ERROR:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Unable to cancel order.",
    });

  } finally {
    if (connection) {
      connection.release();
    }
  }
};

// =====================================================
// HIDE ORDER FROM CUSTOMER HISTORY
// =====================================================

const hideMyOrder = async (req, res) => {
  const orderId = Number(req.params.id);
  const userId = getUserId(req);

  if (!Number.isInteger(orderId) || orderId <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid order ID.",
    });
  }

  try {
    const [orders] = await db.execute(
      `SELECT id, order_status
       FROM orders
       WHERE id = ? AND user_id = ?
       LIMIT 1`,
      [orderId, userId]
    );

    if (!orders.length) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    const status = String(
      orders[0].order_status || ""
    ).toLowerCase();

    if (!["cancelled", "delivered"].includes(status)) {
      return res.status(400).json({
        success: false,
        message:
          "Only cancelled or delivered orders can be removed from history.",
      });
    }

    await db.execute(
      `INSERT IGNORE INTO customer_hidden_orders
       (user_id, order_id)
       VALUES (?, ?)`,
      [userId, orderId]
    );

    return res.json({
      success: true,
      message: "Order hidden from your order history.",
    });

  } catch (error) {
    console.error("HIDE ORDER ERROR:", error);

    return res.status(500).json({
      success: false,
      message:
        "Unable to hide order. Check customer_hidden_orders table.",
    });
  }
};

// =====================================================
// EXPORT
// =====================================================

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
  hideMyOrder,
};