
const { db } = require("../config/db");

// Normalize status to match MySQL ENUM
const normalizeStatus = (status) => {
    if (!status) return "Active";

    const value = String(status).toLowerCase();

    if (value === "inactive" || value === "draft") {
        return "Inactive";
    }

    return "Active";
};

// Get compatible product image
const getProductImage = (product) => {
    return (
        product.main_image ||
        product.image ||
        product.thumbnail ||
        null
    );
};

// =====================================================
// CREATE PRODUCT
// =====================================================

exports.create = async (product, connection = db) => {
    const image = getProductImage(product);

    const sql = `
        INSERT INTO products (
            category_id,
            brand_id,
            name,
            slug,
            description,
            price,
            discount_price,
            sku,
            stock,
            image,
            thumbnail,
            status,
            featured
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const [result] = await connection.query(sql, [
        product.category_id,
        product.brand_id || null,
        product.name,
        product.slug || null,
        product.description || null,
        product.price,
        product.discount_price || 0,
        product.sku || null,
        product.stock || 0,
        image,
        product.thumbnail || image,
        normalizeStatus(product.status),
        product.featured ? 1 : 0
    ]);

    return result.insertId;
};

// =====================================================
// FIND PRODUCT BY ID
// =====================================================

exports.findById = async (id) => {
    const [rows] = await db.query(
        `
        SELECT
            p.*,
            p.product_id AS id,
            p.image AS main_image,
            c.category_name AS category_name,
            c.category_id AS category_id,
            b.brand_name AS brand_name,
            b.brand_id AS brand_id

        FROM products p

        LEFT JOIN categories c
            ON p.category_id = c.category_id

        LEFT JOIN brands b
            ON p.brand_id = b.brand_id

        WHERE p.product_id = ?
        LIMIT 1
        `,
        [id]
    );

    return rows[0] || null;
};

// =====================================================
// FIND PRODUCT BY SKU
// =====================================================

exports.findBySKU = async (sku, connection = db) => {
    if (!sku) return null;

    const [rows] = await connection.query(
        `
        SELECT
            p.*,
            p.product_id AS id,
            p.image AS main_image
        FROM products p
        WHERE p.sku = ?
        LIMIT 1
        `,
        [sku]
    );

    return rows[0] || null;
};

// =====================================================
// FIND ALL PRODUCTS
// =====================================================

exports.findAll = async ({
    page = 1,
    limit = 1000,
    keyword = "",
    category,
    brand,
    sort = "latest"
} = {}) => {

    let sql = `
        SELECT
            p.*,
            p.product_id AS id,
            p.image AS main_image,
            c.category_name AS category_name,
            b.brand_name AS brand_name

        FROM products p

        LEFT JOIN categories c
            ON p.category_id = c.category_id

        LEFT JOIN brands b
            ON p.brand_id = b.brand_id

        WHERE 1 = 1
    `;

    const params = [];

    // SEARCH
    if (keyword && keyword.trim()) {
        sql += `
            AND (
                p.name LIKE ?
                OR p.sku LIKE ?
                OR b.brand_name LIKE ?
                OR c.category_name LIKE ?
            )
        `;

        const value = `%${keyword.trim()}%`;

        params.push(value, value, value, value);
    }

    // CATEGORY FILTER
    if (category !== undefined && category !== null && category !== "") {
        sql += ` AND p.category_id = ? `;
        params.push(Number(category));
    }

    // BRAND FILTER
    if (brand !== undefined && brand !== null && brand !== "") {
        sql += ` AND p.brand_id = ? `;
        params.push(Number(brand));
    }

    // SORT
    switch (sort) {
        case "price_asc":
            sql += ` ORDER BY p.price ASC `;
            break;

        case "price_desc":
            sql += ` ORDER BY p.price DESC `;
            break;

        case "oldest":
            sql += ` ORDER BY p.product_id ASC `;
            break;

        case "name_asc":
            sql += ` ORDER BY p.name ASC `;
            break;

        case "name_desc":
            sql += ` ORDER BY p.name DESC `;
            break;

        case "stock_asc":
            sql += ` ORDER BY p.stock ASC `;
            break;

        case "stock_desc":
            sql += ` ORDER BY p.stock DESC `;
            break;

        default:
            sql += ` ORDER BY p.product_id DESC `;
    }

    const safePage = Math.max(Number(page) || 1, 1);

    const safeLimit = Math.min(
        Math.max(Number(limit) || 1000, 1),
        1000
    );

    const offset = (safePage - 1) * safeLimit;

    sql += ` LIMIT ? OFFSET ? `;

    params.push(safeLimit, offset);

    const [rows] = await db.query(sql, params);

    return rows;
};

// =====================================================
// COUNT PRODUCTS
// =====================================================

exports.count = async ({
    keyword = "",
    category,
    brand
} = {}) => {

    let sql = `
        SELECT COUNT(*) AS total

        FROM products p

        LEFT JOIN categories c
            ON p.category_id = c.category_id

        LEFT JOIN brands b
            ON p.brand_id = b.brand_id

        WHERE 1 = 1
    `;

    const params = [];

    if (keyword && keyword.trim()) {
        sql += `
            AND (
                p.name LIKE ?
                OR p.sku LIKE ?
                OR b.brand_name LIKE ?
                OR c.category_name LIKE ?
            )
        `;

        const value = `%${keyword.trim()}%`;

        params.push(value, value, value, value);
    }

    if (category !== undefined && category !== null && category !== "") {
        sql += ` AND p.category_id = ? `;
        params.push(Number(category));
    }

    if (brand !== undefined && brand !== null && brand !== "") {
        sql += ` AND p.brand_id = ? `;
        params.push(Number(brand));
    }

    const [rows] = await db.query(sql, params);

    return Number(rows[0]?.total || 0);
};

// =====================================================
// UPDATE PRODUCT
// =====================================================

exports.update = async (id, product, connection = db) => {
    const image = getProductImage(product);

    const sql = `
        UPDATE products
        SET
            category_id = ?,
            brand_id = ?,
            name = ?,
            slug = ?,
            description = ?,
            price = ?,
            discount_price = ?,
            sku = ?,
            stock = ?,
            image = ?,
            thumbnail = ?,
            status = ?,
            featured = ?
        WHERE product_id = ?
    `;

    await connection.query(sql, [
        product.category_id,
        product.brand_id || null,
        product.name,
        product.slug || null,
        product.description || null,
        product.price,
        product.discount_price || 0,
        product.sku || null,
        product.stock || 0,
        image,
        product.thumbnail || image,
        normalizeStatus(product.status),
        product.featured ? 1 : 0,
        id
    ]);
};

// =====================================================
// DELETE PRODUCT
// =====================================================

exports.delete = async (id, connection = db) => {
    await connection.query(
        `
        DELETE FROM products
        WHERE product_id = ?
        `,
        [id]
    );
};

// =====================================================
// FEATURED PRODUCTS
// =====================================================

exports.findFeatured = async () => {
    const [rows] = await db.query(
        `
        SELECT
            p.*,
            p.product_id AS id,
            p.image AS main_image,
            c.category_name AS category_name,
            b.brand_name AS brand_name

        FROM products p

        LEFT JOIN categories c
            ON p.category_id = c.category_id

        LEFT JOIN brands b
            ON p.brand_id = b.brand_id

        WHERE p.status = 'Active'
          AND p.featured = 1

        ORDER BY p.product_id DESC
        LIMIT 8
        `
    );

    return rows;
};

// =====================================================
// RELATED PRODUCTS
// =====================================================

exports.findRelated = async (categoryId, productId) => {
    const [rows] = await db.query(
        `
        SELECT
            p.*,
            p.product_id AS id,
            p.image AS main_image,
            c.category_name AS category_name,
            b.brand_name AS brand_name

        FROM products p

        LEFT JOIN categories c
            ON p.category_id = c.category_id

        LEFT JOIN brands b
            ON p.brand_id = b.brand_id

        WHERE p.category_id = ?
          AND p.product_id <> ?
          AND p.status = 'Active'

        ORDER BY p.product_id DESC
        LIMIT 8
        `,
        [categoryId, productId]
    );

    return rows;
};
