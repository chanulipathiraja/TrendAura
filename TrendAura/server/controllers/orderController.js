
const { db } = require("../config/db");

const getUserId = (req) =>
  Number(req.user?.user_id ?? req.user?.userId ?? req.user?.id);

const getProductId = (item) =>
  Number(item.product_id ?? item.productId ?? item.id);

const createOrder = async (req, res) => {
  let connection;

  try {
    const userId = getUserId(req);
    const { items } = req.body;

    if (!Number.isInteger(userId) || userId <= 0) {
      return res.status(401).json({
        success: false,
        message: "Please login first.",
      });
    }

    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    for (const item of items) {
      const productId = getProductId(item);
      const quantity = Number(item.quantity);

      if (
        !Number.isInteger(productId) || productId <= 0 ||
        !Number.isInteger(quantity) || quantity <= 0
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity.",
        });
      }
    }

    connection = await db.getConnection();
    await connection.beginTransaction();

    let totalAmount = 0;
    const verifiedItems = [];

    // Check product price and stock from database
    for (const item of items) {
      const productId = getProductId(item);
      const quantity = Number(item.quantity);

      const [products] = await connection.execute(
        `SELECT product_id, name, price, discount_price, stock, status
         FROM products
         WHERE product_id = ?
         FOR UPDATE`,
        [productId]
      );

      if (!products.length) {
        throw new Error(`Product ID ${productId} not found.`);
      }

      const product = products[0];

      if (product.status !== "Active") {
        throw new Error(`${product.name} is not available.`);
      }

      const availableStock = Number(product.stock || 0);

      if (availableStock < quantity) {
        throw new Error(
          `${product.name}: Only ${availableStock} item(s) available.`
        );
      }

      const price =
        product.discount_price !== null &&
        Number(product.discount_price) > 0
          ? Number(product.discount_price)
          : Number(product.price);

      const itemTotal = Number((price * quantity).toFixed(2));

      totalAmount = Number((totalAmount + itemTotal).toFixed(2));

      verifiedItems.push({
        productId,
        quantity,
        price,
      });
    }

    // Create order using actual table columns
    const [orderResult] = await connection.execute(
      `INSERT INTO orders (user_id, status, total_amount)
       VALUES (?, 'Pending', ?)`,
      [userId, totalAmount]
    );

    const orderId = orderResult.insertId;

    // Save order items and reduce stock
    for (const item of verifiedItems) {
      await connection.execute(
        `INSERT INTO order_items
         (order_id, product_id, quantity, price)
         VALUES (?, ?, ?, ?)`,
        [
          orderId,
          item.productId,
          item.quantity,
          item.price,
        ]
      );

      const [stockUpdate] = await connection.execute(
        `UPDATE products
         SET stock = stock - ?
         WHERE product_id = ? AND stock >= ?`,
        [
          item.quantity,
          item.productId,
          item.quantity,
        ]
      );

      if (stockUpdate.affectedRows !== 1) {
        throw new Error("Unable to update product stock.");
      }
    }

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "Order placed successfully.",
      order: {
        order_id: orderId,
        status: "Pending",
        total_amount: totalAmount,
        items: verifiedItems,
      },
    });

  } catch (error) {
    if (connection) await connection.rollback();

    console.error("CREATE ORDER ERROR:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to place order.",
    });

  } finally {
    if (connection) connection.release();
  }
};

// Get logged-in customer's orders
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
       ORDER BY order_date DESC`,
      [userId]
    );

    if (!orders.length) {
      return res.json({
        success: true,
        totalOrders: 0,
        orders: [],
      });
    }

    const orderIds = orders.map((order) => order.order_id);
    const placeholders = orderIds.map(() => "?").join(",");

    const [items] = await db.execute(
      `SELECT oi.*, p.name AS product_name,
              p.image AS product_image
       FROM order_items oi
       LEFT JOIN products p ON p.product_id = oi.product_id
       WHERE oi.order_id IN (${placeholders})
       ORDER BY oi.order_item_id ASC`,
      orderIds
    );

    const formattedOrders = orders.map((order) => ({
      ...order,
      items: items.filter(
        (item) => Number(item.order_id) === Number(order.order_id)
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

// Get one order
const getOrderById = async (req, res) => {
  try {
    const userId = getUserId(req);
    const orderId = Number(req.params.id);

    const [orders] = await db.execute(
      `SELECT *
       FROM orders
       WHERE order_id = ? AND user_id = ?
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
      `SELECT oi.*, p.name AS product_name,
              p.image AS product_image
       FROM order_items oi
       LEFT JOIN products p ON p.product_id = oi.product_id
       WHERE oi.order_id = ?
       ORDER BY oi.order_item_id ASC`,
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
    console.error("GET ORDER ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to retrieve order.",
    });
  }
};

// Cancel pending order and restore stock once
const cancelMyOrder = async (req, res) => {
  let connection;

  try {
    const userId = getUserId(req);
    const orderId = Number(req.params.id);

    connection = await db.getConnection();
    await connection.beginTransaction();

    const [orders] = await connection.execute(
      `SELECT order_id, status
       FROM orders
       WHERE order_id = ? AND user_id = ?
       FOR UPDATE`,
      [orderId, userId]
    );

    if (!orders.length) {
      throw new Error("Order not found.");
    }

    if (orders[0].status !== "Pending") {
      throw new Error("This order can no longer be cancelled.");
    }

    const [items] = await connection.execute(
      `SELECT product_id, SUM(quantity) AS quantity
       FROM order_items
       WHERE order_id = ?
       GROUP BY product_id`,
      [orderId]
    );

    for (const item of items) {
      await connection.execute(
        `UPDATE products
         SET stock = COALESCE(stock, 0) + ?
         WHERE product_id = ?`,
        [Number(item.quantity), item.product_id]
      );
    }

    await connection.execute(
      `UPDATE orders
       SET status = 'Cancelled'
       WHERE order_id = ?`,
      [orderId]
    );

    await connection.commit();

    return res.json({
      success: true,
      message: "Order cancelled and stock restored.",
    });

  } catch (error) {
    if (connection) await connection.rollback();

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to cancel order.",
    });

  } finally {
    if (connection) connection.release();
  }
};

// Your current database has no customer_hidden_orders table.
// Keep the route working without querying a non-existent table.
const hideMyOrder = async (req, res) => {
  return res.status(501).json({
    success: false,
    message: "Hide order feature is not configured in the database.",
  });
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelMyOrder,
  hideMyOrder,
};
