
const { db } = require("../config/db");

// ======================================
// GET ALL BRANDS
// ======================================

exports.getAll = async () => {
    const [rows] = await db.query(`
        SELECT
            brand_id AS id,
            brand_id,
            brand_name AS name,
            brand_name,
            description,
            logo,
            status
        FROM brands
        WHERE status = 'Active'
        ORDER BY brand_id DESC
    `);

    return rows;
};

// ======================================
// GET BRAND BY ID
// ======================================

exports.getById = async (id) => {
    const [rows] = await db.query(
        `
        SELECT
            brand_id AS id,
            brand_id,
            brand_name AS name,
            brand_name,
            description,
            logo,
            status
        FROM brands
        WHERE brand_id = ?
        LIMIT 1
        `,
        [id]
    );

    return rows[0] || null;
};

// ======================================
// CREATE BRAND
// ======================================

exports.create = async (name, description, logo = null) => {
    const [result] = await db.query(
        `
        INSERT INTO brands
        (
            brand_name,
            description,
            logo,
            status
        )
        VALUES (?, ?, ?, 'Active')
        `,
        [name, description || null, logo]
    );

    return result;
};

// ======================================
// UPDATE BRAND
// ======================================

exports.update = async (id, name, description, logo = null) => {
    let sql;
    let params;

    if (logo) {
        sql = `
            UPDATE brands
            SET
                brand_name = ?,
                description = ?,
                logo = ?
            WHERE brand_id = ?
        `;

        params = [name, description || null, logo, id];
    } else {
        sql = `
            UPDATE brands
            SET
                brand_name = ?,
                description = ?
            WHERE brand_id = ?
        `;

        params = [name, description || null, id];
    }

    const [result] = await db.query(sql, params);

    return result;
};

// ======================================
// DELETE BRAND
// ======================================

exports.delete = async (id) => {
    const [result] = await db.query(
        `
        DELETE FROM brands
        WHERE brand_id = ?
        `,
        [id]
    );

    return result;
};
