
const { db } = require("../config/db");

// ======================================
// GET ALL CATEGORIES
// ======================================

exports.getAll = async () => {
    const [rows] = await db.query(`
        SELECT
            category_id AS id,
            category_id,
            category_name AS name,
            category_name,
            description
        FROM categories
        ORDER BY category_id DESC
    `);

    return rows;
};

// ======================================
// GET CATEGORY BY ID
// ======================================

exports.getById = async (id) => {
    const [rows] = await db.query(
        `
        SELECT
            category_id AS id,
            category_id,
            category_name AS name,
            category_name,
            description
        FROM categories
        WHERE category_id = ?
        LIMIT 1
        `,
        [id]
    );

    return rows[0] || null;
};

// ======================================
// CREATE CATEGORY
// ======================================

exports.create = async (category_name, description) => {
    const [result] = await db.query(
        `
        INSERT INTO categories
        (category_name, description)
        VALUES (?, ?)
        `,
        [category_name, description || null]
    );

    return result;
};

// ======================================
// UPDATE CATEGORY
// ======================================

exports.update = async (id, category_name, description) => {
    const [result] = await db.query(
        `
        UPDATE categories
        SET
            category_name = ?,
            description = ?
        WHERE category_id = ?
        `,
        [category_name, description || null, id]
    );

    return result;
};

// ======================================
// DELETE CATEGORY
// ======================================

exports.delete = async (id) => {
    const [result] = await db.query(
        `
        DELETE FROM categories
        WHERE category_id = ?
        `,
        [id]
    );

    return result;
};
