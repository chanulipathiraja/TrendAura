
const { db } = require("../config/db");

// ======================================
// CREATE PRODUCT IMAGE
// ======================================

exports.create = async (
    productId,
    imageUrl,
    isPrimary = false,
    connection = db
) => {
    const [result] = await connection.query(
        `
        INSERT INTO product_images
        (
            product_id,
            image_url,
            is_primary
        )
        VALUES (?, ?, ?)
        `,
        [
            productId,
            imageUrl,
            isPrimary ? 1 : 0
        ]
    );

    return result.insertId;
};

// ======================================
// GET PRODUCT IMAGES
// ======================================

exports.getImages = async (
    productId,
    connection = db
) => {
    const [rows] = await connection.query(
        `
        SELECT
            image_id AS id,
            product_id,
            image_url,
            is_primary AS is_main
        FROM product_images
        WHERE product_id = ?
        ORDER BY is_primary DESC, image_id ASC
        `,
        [productId]
    );

    return rows;
};

// ======================================
// GET PRIMARY IMAGE
// ======================================

exports.getPrimaryImage = async (
    productId,
    connection = db
) => {
    const [rows] = await connection.query(
        `
        SELECT
            image_id AS id,
            product_id,
            image_url,
            is_primary AS is_main
        FROM product_images
        WHERE product_id = ?
        AND is_primary = 1
        LIMIT 1
        `,
        [productId]
    );

    return rows[0] || null;
};

// ======================================
// DELETE ALL PRODUCT IMAGES
// ======================================

exports.deleteByProductId = async (
    productId,
    connection = db
) => {
    const [result] = await connection.query(
        `
        DELETE FROM product_images
        WHERE product_id = ?
        `,
        [productId]
    );

    return result.affectedRows;
};

// ======================================
// DELETE IMAGE BY ID
// ======================================

exports.delete = async (
    imageId,
    connection = db
) => {
    const [result] = await connection.query(
        `
        DELETE FROM product_images
        WHERE image_id = ?
        `,
        [imageId]
    );

    return result.affectedRows;
};
