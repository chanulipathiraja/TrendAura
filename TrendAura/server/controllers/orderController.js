
const { db } = require("../config/db");

/* =====================================================
   HELPERS
===================================================== */

const getProductId = (item) => {
  return (
    item.product_id ??
    item.productId ??
    item.id
  );
};

const getOrderItems = (items) => {
  if (!Array.isArray(items)) {
    return [];
  }

  return items.map((item) => ({
    ...item,
    product_id: getProductId(item),
    quantity: Number(item.quantity || 1),
    price: Number(item.price || 0),
  }));
};

const parseOrderItems = (items) => {
  if (Array.isArray(items)) {
    return items;
  }

  if (typeof items === "string") {
    try {
      const parsed = JSON.parse(items);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  return [];
};

/* =====================================================
   CREATE ORDER
   POST /api/orders

   This function:
   1. Validates products and quantities
   2. Locks product rows
   3. Decreases stock
   4. Saves the order
   5. Commits transaction
===================================================== */

exports.createOrder = async (req, res) => {
  let connection;
  let transactionStarted = false;

  try {
    const order = req.body || {};

    const items = getOrderItems(order.items);

    if (items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Order items are required.",
      });
    }

    /* -------------------------------------------------
       VALIDATE ITEMS
    ------------------------------------------------- */

    const stockItems = new Map();

    for (const item of items) {
      const productId = getProductId(item);
      const quantity = Number(item.quantity);

      if (
        productId === undefined ||
        productId === null ||
        !Number.isInteger(Number(productId)) ||
        Number(productId) <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product ID.",
        });
      }

      if (
        !Number.isInteger(quantity) ||
        quantity <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product quantity.",
        });
      }

      const numericProductId = Number(productId);

      if (stockItems.has(numericProductId)) {
        stockItems.set(
          numericProductId,
          stockItems.get(numericProductId) + quantity
        );
      } else {
        stockItems.set(numericProductId, quantity);
      }
    }

    /* -------------------------------------------------
       GET MYSQL CONNECTION
    ------------------------------------------------- */

    connection = await db.getConnection();

    await connection.beginTransaction();

    transactionStarted = true;

    console.log("------------------------------------");
    console.log("🛒 NEW ORDER REQUEST");
    console.log("Order ID:", order.id);
    console.log("Products:", stockItems);
    console.log("------------------------------------");

    /* -------------------------------------------------
       DECREASE PRODUCT STOCK
    ------------------------------------------------- */

    const updatedStocks = [];

    for (const [productId, quantity] of stockItems.entries()) {
      console.log("------------------------------------");
      console.log("STOCK UPDATE REQUEST");
      console.log("Product ID:", productId);
      console.log("Purchase Quantity:", quantity);

      /* -----------------------------------------------
         LOCK PRODUCT ROW
      ----------------------------------------------- */

      const [products] = await connection.query(
        `
        SELECT
          product_id,
          name,
          stock
        FROM products
        WHERE product_id = ?
        FOR UPDATE
        `,
        [productId]
      );

      if (products.length === 0) {
        throw new Error(
          `Product not found. Product ID: ${productId}`
        );
      }

      const product = products[0];

      const currentStock = Number(product.stock);

      console.log("Product Name:", product.name);
      console.log("CURRENT DATABASE STOCK:", currentStock);

      /* -----------------------------------------------
         CHECK AVAILABLE STOCK
      ----------------------------------------------- */

      if (
        !Number.isFinite(currentStock) ||
        currentStock < 0
      ) {
        throw new Error(
          `Invalid stock value for ${product.name}`
        );
      }

      if (currentStock < quantity) {
        throw new Error(
          `Insufficient stock for ${product.name}. ` +
          `Available: ${currentStock}, Requested: ${quantity}`
        );
      }

      /* -----------------------------------------------
         UPDATE STOCK IN MYSQL
      ----------------------------------------------- */

      const [updateResult] = await connection.query(
        `
        UPDATE products
        SET stock = stock - ?
        WHERE product_id = ?
          AND stock >= ?
        `,
        [
          quantity,
          productId,
          quantity,
        ]
      );

      console.log(
        "STOCK UPDATE RESULT:",
        updateResult
      );

      if (updateResult.affectedRows !== 1) {
        throw new Error(
          `Stock update failed for product ${productId}`
        );
      }

      /* -----------------------------------------------
         VERIFY UPDATED STOCK
      ----------------------------------------------- */

      const [updatedProductRows] = await connection.query(
        `
        SELECT product_id, name, stock
        FROM products
        WHERE product_id = ?
        `,
        [productId]
      );

      const newStock = Number(
        updatedProductRows[0].stock
      );

      console.log("UPDATED DATABASE STOCK:", newStock);

      updatedStocks.push({
        product_id: productId,
        name: product.name,
        purchased_quantity: quantity,
        old_stock: currentStock,
        stock: newStock,
      });

      console.log("------------------------------------");
    }

    /* -------------------------------------------------
       PREPARE ORDER DATA
    ------------------------------------------------- */

    const orderId =
      order.id ||
      order.order_id ||
      `ORD-${Date.now()}`;

    const orderItems = items.map((item) => ({
      ...item,
      id: getProductId(item),
      product_id: getProductId(item),
      quantity: Number(item.quantity || 1),
      price: Number(item.price || 0),
      color: item.color || "",
      size: item.size || "",
    }));

    const orderData = {
      order_id: orderId,
      id: orderId,

      customer_name:
        order.customerName ||
        order.customer_name ||
        "TrendAura Customer",

      email:
        order.email ||
        order.customer_email ||
        "",

      phone:
        order.phone ||
        order.customer_phone ||
        "",

      address:
        order.address ||
        order.shipping_address ||
        "",

      district:
        order.district || "",

      postal_code:
        order.postalCode ||
        order.postal_code ||
        "",

      items: JSON.stringify(orderItems),

      subtotal: Number(order.subtotal || 0),

      discount: Number(order.discount || 0),

      shipping: Number(order.shipping || 0),

      total:
        Number(
          order.total ??
          order.total_amount ??
          0
        ),

      coupon:
        order.coupon || null,

      coupon_discount:
        Number(order.couponDiscount || 0),

      payment_method:
        order.paymentMethod ||
        order.payment_method ||
        "Cash on Delivery",

      status:
        order.status || "Pending",

      date:
        order.date ||
        new Date().toLocaleString(),

      created_at:
        order.createdAt ||
        order.created_at ||
        new Date(),
    };

    /* -------------------------------------------------
       GET ORDERS TABLE COLUMNS

       This checks your actual MySQL orders table
       columns before inserting the order.
    ------------------------------------------------- */

    const [orderColumns] = await connection.query(
      "SHOW COLUMNS FROM orders"
    );

    const availableColumns = orderColumns.map(
      (column) => column.Field
    );

    const insertColumns = [];
    const insertValues = [];

    for (const column of availableColumns) {
      const normalizedColumn =
        column.toLowerCase();

      let value;
      let shouldInsert = false;

      switch (normalizedColumn) {
        case "order_id":
          value = orderId;
          shouldInsert = true;
          break;

        case "id":
          // Do not insert into an auto-increment ID.
          if (
            !String(
              orderColumns.find(
                (c) => c.Field === column
              )?.Extra || ""
            ).includes("auto_increment")
          ) {
            value = orderId;
            shouldInsert = true;
          }
          break;

        case "customer_name":
        case "customername":
          value = orderData.customer_name;
          shouldInsert = true;
          break;

        case "email":
        case "customer_email":
          value = orderData.email;
          shouldInsert = true;
          break;

        case "phone":
        case "customer_phone":
          value = orderData.phone;
          shouldInsert = true;
          break;

        case "address":
        case "shipping_address":
          value = orderData.address;
          shouldInsert = true;
          break;

        case "district":
          value = orderData.district;
          shouldInsert = true;
          break;

        case "postal_code":
        case "postalcode":
          value = orderData.postal_code;
          shouldInsert = true;
          break;

        case "items":
        case "order_items":
          value = orderData.items;
          shouldInsert = true;
          break;

        case "subtotal":
          value = orderData.subtotal;
          shouldInsert = true;
          break;

        case "discount":
          value = orderData.discount;
          shouldInsert = true;
          break;

        case "shipping":
        case "shipping_fee":
          value = orderData.shipping;
          shouldInsert = true;
          break;

        case "total":
        case "total_amount":
        case "amount":
          value = orderData.total;
          shouldInsert = true;
          break;

        case "coupon":
        case "coupon_code":
          value = orderData.coupon;
          shouldInsert = true;
          break;

        case "coupon_discount":
          value = orderData.coupon_discount;
          shouldInsert = true;
          break;

        case "payment_method":
        case "paymentmethod":
          value = orderData.payment_method;
          shouldInsert = true;
          break;

        case "status":
        case "order_status":
          value = orderData.status;
          shouldInsert = true;
          break;

        case "date":
        case "order_date":
          value = orderData.date;
          shouldInsert = true;
          break;

        case "created_at":
        case "createdat":
          value = orderData.created_at;
          shouldInsert = true;
          break;

        default:
          break;
      }

      if (shouldInsert) {
        insertColumns.push(`\`${column}\``);
        insertValues.push(value);
      }
    }

    if (insertColumns.length === 0) {
      throw new Error(
        "No matching columns found in orders table."
      );
    }

    /* -------------------------------------------------
       INSERT ORDER
    ------------------------------------------------- */

    const placeholders = insertColumns
      .map(() => "?")
      .join(", ");

    const insertSQL = `
      INSERT INTO orders
      (${insertColumns.join(", ")})
      VALUES (${placeholders})
    `;

    const [orderResult] = await connection.query(
      insertSQL,
      insertValues
    );

    /* -------------------------------------------------
       COMMIT TRANSACTION
    ------------------------------------------------- */

    await connection.commit();

    transactionStarted = false;

    console.log("------------------------------------");
    console.log("✅ ORDER SUCCESSFUL");
    console.log("Order ID:", orderId);
    console.log("Stock Updated:", updatedStocks);
    console.log("------------------------------------");

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      orderId,
      order_id: orderId,
      insertedOrderId: orderResult.insertId,
      updatedStocks,
    });
  } catch (error) {
    /* -------------------------------------------------
       ROLLBACK STOCK AND ORDER
    ------------------------------------------------- */

    if (connection && transactionStarted) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error(
          "ROLLBACK ERROR:",
          rollbackError.message
        );
      }
    }

    console.error("------------------------------------");
    console.error("❌ CREATE ORDER ERROR");
    console.error(error.message);
    console.error("------------------------------------");

    return res.status(500).json({
      success: false,
      message:
        error.message ||
        "Unable to place order.",
    });
  } finally {
    if (connection) {
      connection.release();
    }
  }
};

/* =====================================================
   GET ALL ORDERS
   GET /api/orders
===================================================== */

exports.getAllOrders = async (req, res) => {
  try {
    const [orders] = await db.query(
      `
      SELECT *
      FROM orders
      ORDER BY created_at DESC
      `
    );

    const formattedOrders = orders.map((order) => {
      return {
        ...order,
        items: parseOrderItems(order.items),
      };
    });

    return res.status(200).json({
      success: true,
      orders: formattedOrders,
    });
  } catch (error) {
    console.error(
      "GET ALL ORDERS ERROR:",
      error.message
    );

    return res.status(500).json({
      success: false,
      message: "Unable to load orders.",
    });
  }
};
