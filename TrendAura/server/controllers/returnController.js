
const { db } = require("../config/db");

const getUserId = (req) =>
  Number(req.user?.user_id ?? req.user?.userId ?? req.user?.id);

const createReturn = async (req, res) => {
  let connection;

  try {
    const userId = getUserId(req);
    const orderItemId = Number(req.body.order_item_id);
    const quantity = Number(req.body.quantity);
    const reason = String(req.body.reason || "").trim();

    if (
      !Number.isInteger(userId) || userId <= 0 ||
      !Number.isInteger(orderItemId) || orderItemId <= 0 ||
      !Number.isInteger(quantity) || quantity <= 0 ||
      !reason
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid order item, quantity and reason."
      });
    }

    connection = await db.getConnection();
    await connection.beginTransaction();

    // Verify that this order item belongs to the logged-in customer.
    const [items] = await connection.execute(
      `SELECT
         oi.order_item_id,
         oi.order_id,
         oi.product_id,
         oi.quantity AS purchased_quantity,
         o.status
       FROM order_items oi
       INNER JOIN orders o ON o.order_id = oi.order_id
       WHERE oi.order_item_id = ?
         AND o.user_id = ?
       FOR UPDATE`,
      [orderItemId, userId]
    );

    if (!items.length) {
      throw new Error("Order item not found.");
    }

    const item = items[0];

    if (item.status !== "Delivered") {
      throw new Error("Only delivered items can be returned.");
    }

    // Do not allow total requested/approved quantity to exceed purchase.
    const [existing] = await connection.execute(
      `SELECT COALESCE(SUM(quantity), 0) AS used_quantity
       FROM returns
       WHERE order_item_id = ?
         AND status IN ('Pending', 'Approved')`,
      [orderItemId]
    );

    const usedQuantity = Number(existing[0].used_quantity || 0);
    const purchasedQuantity = Number(item.purchased_quantity);

    if (usedQuantity + quantity > purchasedQuantity) {
      throw new Error(
        `You can return only ${purchasedQuantity - usedQuantity} more item(s).`
      );
    }

    const [result] = await connection.execute(
      `INSERT INTO returns
       (order_id, order_item_id, user_id, product_id, quantity, reason)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        item.order_id,
        item.order_item_id,
        userId,
        item.product_id,
        quantity,
        reason
      ]
    );

    await connection.commit();

    return res.status(201).json({
      success: true,
      message: "Return request submitted successfully.",
      return_id: result.insertId
    });

  } catch (error) {
    if (connection) await connection.rollback();

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to submit return request."
    });

  } finally {
    if (connection) connection.release();
  }
};


// Customer: view own return requests
const getMyReturns = async (req, res) => {
  try {
    const userId = getUserId(req);

    const [returns] = await db.execute(
      `SELECT
         r.*,
         p.name AS product_name,
         p.image AS product_image,
         oi.price AS price,
         u.first_name,
         u.last_name,
         u.email,
         u.phone,
         u.address
       FROM returns r
       INNER JOIN products p ON p.product_id = r.product_id
       INNER JOIN order_items oi ON oi.order_item_id = r.order_item_id
       INNER JOIN users u ON u.user_id = r.user_id
       WHERE r.user_id = ?
       ORDER BY r.created_at DESC`,
      [userId]
    );

    return res.json({ success: true, returns });

  } catch (error) {
    console.error("GET CUSTOMER RETURNS:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load return requests."
    });
  }
};


// Admin: view all return requests
const getAllReturns = async (req, res) => {
  try {
    const [returns] = await db.execute(
      `SELECT
         r.*,
         p.name AS product_name,
         p.image AS product_image,
         oi.price AS price,
         u.first_name,
         u.last_name,
         u.email,
         u.phone,
         u.address
       FROM returns r
       INNER JOIN products p ON p.product_id = r.product_id
       INNER JOIN order_items oi ON oi.order_item_id = r.order_item_id
       INNER JOIN users u ON u.user_id = r.user_id
       ORDER BY r.created_at DESC`
    );

    return res.json({ success: true, returns });

  } catch (error) {
    console.error("GET ALL RETURNS:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load return requests."
    });
  }
};


// Admin: approve or reject a return
const updateReturnStatus = async (req, res) => {
  const returnId = Number(req.params.id);
  const status = String(req.body.status || "");

  if (!Number.isInteger(returnId) || returnId <= 0) {
    return res.status(400).json({
      success: false,
      message: "Invalid return ID."
    });
  }

  if (!["Approved", "Rejected"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid return status."
    });
  }

  let connection;

  try {
    connection = await db.getConnection();
    await connection.beginTransaction();

    const [rows] = await connection.execute(
      `SELECT return_id, product_id, quantity, status
       FROM returns
       WHERE return_id = ?
       FOR UPDATE`,
      [returnId]
    );

    if (!rows.length) {
      throw new Error("Return request not found.");
    }

    const returnItem = rows[0];

    if (returnItem.status !== "Pending") {
      throw new Error(
        `This return has already been ${returnItem.status.toLowerCase()}.`
      );
    }

    // Only an approval increases product stock.
    if (status === "Approved") {
      const [stockResult] = await connection.execute(
        `UPDATE products
         SET stock = COALESCE(stock, 0) + ?
         WHERE product_id = ?`,
        [returnItem.quantity, returnItem.product_id]
      );

      if (stockResult.affectedRows !== 1) {
        throw new Error("Unable to restore product stock.");
      }
    }

    await connection.execute(
      `UPDATE returns
       SET status = ?, reviewed_at = CURRENT_TIMESTAMP
       WHERE return_id = ? AND status = 'Pending'`,
      [status, returnId]
    );

    await connection.commit();

    return res.json({
      success: true,
      message: status === "Approved"
        ? "Return approved and stock restored."
        : "Return request rejected."
    });

  } catch (error) {
    if (connection) await connection.rollback();

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to update return."
    });

  } finally {
    if (connection) connection.release();
  }
};

module.exports = {
  createReturn,
  getMyReturns,
  getAllReturns,
  updateReturnStatus
};
