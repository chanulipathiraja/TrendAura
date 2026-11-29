const { db } = require("../config/db");

// ======================================
// ADD TO WISHLIST
// ======================================

exports.add = async (userId, productId) => {

    const [existing] = await db.query(
        `SELECT wishlist_id
         FROM wishlist
         WHERE user_id = ? AND product_id = ?
         LIMIT 1`,
        [userId, productId]
    );

    if (existing.length > 0) {
        return existing[0].wishlist_id;
    }

    const [result] = await db.query(
        `INSERT INTO wishlist (user_id, product_id)
         VALUES (?, ?)`,
        [userId, productId]
    );

    return result.insertId;
};

// ======================================
// CUSTOMER WISHLIST
// ======================================

exports.findByUserId = async (userId) => {

    const [rows] = await db.query(
        `
        SELECT
            w.wishlist_id,
            w.user_id,
            w.product_id,

            p.name,
            p.description,
            p.price,
            p.discount_price,
            p.stock,
            p.sku,
            p.image AS main_image,
            p.thumbnail,
            p.status,

            c.category_id,
            c.category_name AS category,

            b.brand_id,
            b.brand_name AS brand

        FROM wishlist w

        INNER JOIN products p
            ON w.product_id = p.product_id

        LEFT JOIN categories c
            ON p.category_id = c.category_id

        LEFT JOIN brands b
            ON p.brand_id = b.brand_id

        WHERE w.user_id = ?

        ORDER BY w.wishlist_id DESC
        `,
        [userId]
    );

    return rows;
};

// ======================================
// ADMIN WISHLIST
// ======================================

exports.findAll = async () => {

    const [rows] = await db.query(
        `
        SELECT
            w.wishlist_id,
            w.user_id,
            w.product_id,

            p.name AS product_name,
            p.description,
            p.price,
            p.discount_price,
            p.image AS main_image,
            p.thumbnail,
            p.stock,
            p.sku,
            p.status,

            c.category_name AS category,
            b.brand_name AS brand,

            u.first_name,
            u.last_name,
            u.email,
            u.phone

        FROM wishlist w

        INNER JOIN users u
            ON w.user_id = u.user_id

        INNER JOIN products p
            ON w.product_id = p.product_id

        LEFT JOIN categories c
            ON p.category_id = c.category_id

        LEFT JOIN brands b
            ON p.brand_id = b.brand_id

        ORDER BY w.wishlist_id DESC
        `
    );

    return rows;
};

// ======================================
// REMOVE WISHLIST ITEM
// ======================================

exports.removeById = async (userId, wishlistId) => {

    const [result] = await db.query(
        `
        DELETE FROM wishlist
        WHERE wishlist_id = ?
        AND user_id = ?
        `,
        [wishlistId, userId]
    );

    return result.affectedRows;
};

// ======================================
// REMOVE BY PRODUCT
// ======================================

exports.remove = async (userId, productId) => {

    const [result] = await db.query(
        `
        DELETE FROM wishlist
        WHERE user_id = ?
        AND product_id = ?
        `,
        [userId, productId]
    );

    return result.affectedRows;
};

// ======================================
// CLEAR WISHLIST
// ======================================

exports.clear = async (userId) => {

    const [result] = await db.query(
        `
        DELETE FROM wishlist
        WHERE user_id = ?
        `,
        [userId]
    );

    return result.affectedRows;
};