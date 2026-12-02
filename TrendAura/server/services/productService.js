const { db } = require("../config/db");
const Product = require("../models/productModel");
const ProductImage = require("../models/productImageModel");
const slugify = require("slugify");
const fs = require("fs");
const path = require("path");

// =====================================================
// HELPERS
// =====================================================

const parseOptions = (value) => {
    if (!value) {
        return [];
    }

    // Already array
    if (Array.isArray(value)) {
        return value
            .map((item) => String(item).trim())
            .filter(Boolean);
    }

    // JSON string
    if (typeof value === "string") {
        try {
            const parsed = JSON.parse(value);

            if (Array.isArray(parsed)) {
                return parsed
                    .map((item) => String(item).trim())
                    .filter(Boolean);
            }
        } catch (error) {
            // Ignore JSON error
        }

        // comma separated fallback
        return value
            .split(",")
            .map((item) => item.trim())
            .filter(Boolean);
    }

    return [];
};


const normalizeOptions = (items) => {
    return [
        ...new Set(
            items
                .map((item) => String(item).trim())
                .filter(Boolean)
        )
    ];
};


// =====================================================
// SAVE PRODUCT OPTIONS
// =====================================================

const saveProductOptions = async (
    connection,
    productId,
    colors = [],
    sizes = []
) => {

    const normalizedColors =
        normalizeOptions(colors);

    const normalizedSizes =
        normalizeOptions(sizes);

    // -----------------------------
    // COLORS
    // -----------------------------

    for (const color of normalizedColors) {

        await connection.query(
            `
            INSERT IGNORE INTO product_options
            (
                product_id,
                option_type,
                option_value
            )
            VALUES (?, 'color', ?)
            `,
            [
                productId,
                color
            ]
        );
    }


    

    // -----------------------------
    // SIZES
    // -----------------------------

    for (const size of normalizedSizes) {

        await connection.query(
            `
            INSERT IGNORE INTO product_options
            (
                product_id,
                option_type,
                option_value
            )
            VALUES (?, 'size', ?)
            `,
            [
                productId,
                size
            ]
        );
    }
};


// =====================================================
// GET PRODUCT OPTIONS
// =====================================================

const getProductOptions = async (
    productId,
    connection = db
) => {

    const [rows] =
        await connection.query(
            `
            SELECT
                id,
                product_id,
                option_type,
                option_value
            FROM product_options
            WHERE product_id = ?
            ORDER BY
                option_type ASC,
                id ASC
            `,
            [productId]
        );


    const colors = rows
        .filter(
            (item) =>
                item.option_type === "color"
        )
        .map(
            (item) =>
                item.option_value
        );


    const sizes = rows
        .filter(
            (item) =>
                item.option_type === "size"
        )
        .map(
            (item) =>
                item.option_value
        );


    return {
        colors,
        sizes
    };
};


// =====================================================
// CREATE PRODUCT
// =====================================================

exports.createProduct = async (
    data,
    files
) => {

    const connection =
        await db.getConnection();

    try {

        await connection.beginTransaction();


        // -----------------------------------------------
        // VALIDATION
        // -----------------------------------------------

        if (
            !data.name ||
            !data.name.trim()
        ) {
            throw new Error(
                "Product name is required"
            );
        }


        if (!data.category_id) {
            throw new Error(
                "Category is required"
            );
        }


        if (!data.brand_id) {
            throw new Error(
                "Brand is required"
            );
        }


        if (
            !data.price ||
            Number(data.price) <= 0
        ) {
            throw new Error(
                "Invalid product price"
            );
        }


        // -----------------------------------------------
        // OPTIONS
        // -----------------------------------------------

        const colors =
            parseOptions(data.colors);

        const sizes =
            parseOptions(data.sizes);


        // -----------------------------------------------
        // SKU DUPLICATE CHECK
        // -----------------------------------------------

        if (
            data.sku &&
            data.sku.trim()
        ) {

            const existingSKU =
                await Product.findBySKU(
                    data.sku.trim(),
                    connection
                );


            if (existingSKU) {

                throw new Error(
                    "SKU already exists"
                );
            }
        }


        // -----------------------------------------------
        // THUMBNAIL
        // -----------------------------------------------

        const thumbnail =
            files?.thumbnail?.[0]?.filename ||
            null;


        // -----------------------------------------------
        // PRODUCT DATA
        // -----------------------------------------------

        const product = {

            name:
                data.name.trim(),


            description:
                data.description
                    ? data.description.trim()
                    : null,


            price:
                Number(data.price),


            discount_price:
                data.discount_price !== undefined &&
                data.discount_price !== ""
                    ? Number(
                        data.discount_price
                    )
                    : null,


            stock:
                data.stock !== undefined &&
                data.stock !== ""
                    ? Number(data.stock)
                    : 0,


            sku:
                data.sku
                    ? data.sku.trim()
                    : null,


            category_id:
                Number(data.category_id),


            brand_id:
                Number(data.brand_id),


            main_image:
                thumbnail,


            status:
                data.status &&
                String(data.status).trim()
                    ? String(
                        data.status
                    ).toLowerCase()
                    : "active"
        };


        console.log(
            "================================="
        );

        console.log(
            "📦 CREATE PRODUCT"
        );

        console.log(
            "================================="
        );

        console.log(
            "Name:",
            product.name
        );

        console.log(
            "Category:",
            product.category_id
        );

        console.log(
            "Brand:",
            product.brand_id
        );

        console.log(
            "Price:",
            product.price
        );

        console.log(
            "Discount:",
            product.discount_price
        );

        console.log(
            "Stock:",
            product.stock
        );

        console.log(
            "SKU:",
            product.sku
        );

        console.log(
            "Main Image:",
            product.main_image
        );

        console.log(
            "Colors:",
            colors
        );

        console.log(
            "Sizes:",
            sizes
        );

        console.log(
            "Status:",
            product.status
        );

        console.log(
            "================================="
        );


        // -----------------------------------------------
        // INSERT PRODUCT
        // -----------------------------------------------

        const productId =
            await Product.create(
                product,
                connection
            );


        // -----------------------------------------------
        // SAVE THUMBNAIL
        // -----------------------------------------------

        if (thumbnail) {

            await ProductImage.create(
                productId,
                thumbnail,
                true,
                connection
            );
        }


        // -----------------------------------------------
        // SAVE GALLERY IMAGES
        // -----------------------------------------------

        if (
            files?.gallery?.length
        ) {

            for (
                const image
                of files.gallery
            ) {

                await ProductImage.create(
                    productId,
                    image.filename,
                    false,
                    connection
                );
            }
        }


        // -----------------------------------------------
        // SAVE COLORS + SIZES
        // -----------------------------------------------

        await saveProductOptions(
            connection,
            productId,
            colors,
            sizes
        );


        // -----------------------------------------------
        // COMMIT
        // -----------------------------------------------

        await connection.commit();


        console.log(
            `✅ Product ${productId} created successfully`
        );


        return {

            product_id:
                productId,

            colors,

            sizes
        };


    } catch (error) {

        await connection.rollback();


        console.error(
            "❌ CREATE PRODUCT ERROR:",
            error
        );


        throw error;


    } finally {

        connection.release();
    }
};


// =====================================================
// UPDATE PRODUCT
// =====================================================

exports.updateProduct = async (
    id,
    data,
    files
) => {

    const connection =
        await db.getConnection();

    try {

        await connection.beginTransaction();


        // -----------------------------------------------
        // FIND EXISTING PRODUCT
        // -----------------------------------------------

        const existingProduct =
            await Product.findById(id);


        if (!existingProduct) {

            throw new Error(
                "Product not found"
            );
        }


        // -----------------------------------------------
        // OPTIONS
        // -----------------------------------------------

        const colors =
            parseOptions(data.colors);

        const sizes =
            parseOptions(data.sizes);


        // -----------------------------------------------
        // SKU DUPLICATE CHECK
        // -----------------------------------------------

        if (
            data.sku &&
            data.sku.trim()
        ) {

            const skuRow =
                await Product.findBySKU(
                    data.sku.trim(),
                    connection
                );


            if (
                skuRow &&
                Number(skuRow.id) !==
                    Number(id)
            ) {

                throw new Error(
                    "SKU already exists"
                );
            }
        }


        // -----------------------------------------------
        // NEW THUMBNAIL
        // -----------------------------------------------

        const newThumbnail =
            files?.thumbnail?.[0]?.filename ||
            null;


        const mainImage =
            newThumbnail ||
            existingProduct.main_image ||
            null;


        // -----------------------------------------------
        // PRODUCT DATA
        // -----------------------------------------------

        const product = {

            name:
                data.name.trim(),


            description:
                data.description
                    ? data.description.trim()
                    : null,


            price:
                Number(data.price),


            discount_price:
                data.discount_price !== undefined &&
                data.discount_price !== ""
                    ? Number(
                        data.discount_price
                    )
                    : null,


            stock:
                data.stock !== undefined &&
                data.stock !== ""
                    ? Number(data.stock)
                    : 0,


            sku:
                data.sku
                    ? data.sku.trim()
                    : null,


            category_id:
                Number(data.category_id),


            brand_id:
                Number(data.brand_id),


            main_image:
                mainImage,


            status:
                data.status &&
                String(data.status).trim()
                    ? String(
                        data.status
                    ).toLowerCase()
                    : "active"
        };


        console.log(
            "================================="
        );

        console.log(
            "✏️ UPDATE PRODUCT"
        );

        console.log(
            "================================="
        );

        console.log(
            "Product ID:",
            id
        );

        console.log(
            "Name:",
            product.name
        );

        console.log(
            "Colors:",
            colors
        );

        console.log(
            "Sizes:",
            sizes
        );

        console.log(
            "================================="
        );


        // -----------------------------------------------
        // UPDATE PRODUCT
        // -----------------------------------------------

        await Product.update(
            id,
            product,
            connection
        );


        // -----------------------------------------------
        // NEW THUMBNAIL
        // -----------------------------------------------

        if (newThumbnail) {

            await connection.query(
                `
                DELETE FROM product_images
                WHERE product_id = ?
                AND is_primary = 1
                `,
                [id]
            );


            await ProductImage.create(
                id,
                newThumbnail,
                true,
                connection
            );
        }


        // -----------------------------------------------
        // NEW GALLERY IMAGES
        // -----------------------------------------------

        if (
            files?.gallery?.length
        ) {

            for (
                const image
                of files.gallery
            ) {

                await ProductImage.create(
                    id,
                    image.filename,
                    false,
                    connection
                );
            }
        }


        // -----------------------------------------------
        // UPDATE COLORS + SIZES
        // -----------------------------------------------

        await connection.query(
            `
            DELETE FROM product_options
            WHERE product_id = ?
            `,
            [id]
        );


        await saveProductOptions(
            connection,
            id,
            colors,
            sizes
        );


        // -----------------------------------------------
        // COMMIT
        // -----------------------------------------------

        await connection.commit();


        console.log(
            `✅ Product ${id} updated successfully`
        );


        return {

            product_id:
                id,

            colors,

            sizes
        };


    } catch (error) {

        await connection.rollback();


        console.error(
            "❌ UPDATE PRODUCT ERROR:",
            error
        );


        throw error;


    } finally {

        connection.release();
    }
};


// =====================================================
// DELETE PRODUCT
// =====================================================

exports.deleteProduct = async (
    id
) => {

    const connection =
        await db.getConnection();

    try {

        await connection.beginTransaction();


        // -----------------------------------------------
        // FIND PRODUCT
        // -----------------------------------------------

        const product =
            await Product.findById(id);


        if (!product) {

            throw new Error(
                "Product not found"
            );
        }


        // -----------------------------------------------
        // GET IMAGES
        // -----------------------------------------------

        const images =
            await ProductImage.getImages(
                id,
                connection
            );


        // -----------------------------------------------
        // DELETE IMAGE FILES
        // -----------------------------------------------

        for (
            const img
            of images
        ) {

            if (!img.image_url) {
                continue;
            }


            const filePath =
                path.join(
                    __dirname,
                    "../uploads/products",
                    img.image_url
                );


            if (
                fs.existsSync(filePath)
            ) {

                try {

                    fs.unlinkSync(
                        filePath
                    );


                    console.log(
                        "🗑️ Deleted image:",
                        img.image_url
                    );

                } catch (
                    fileError
                ) {

                    console.error(
                        "Image delete error:",
                        fileError.message
                    );
                }
            }
        }


        // -----------------------------------------------
        // DELETE PRODUCT OPTIONS
        // -----------------------------------------------

        await connection.query(
            `
            DELETE FROM product_options
            WHERE product_id = ?
            `,
            [id]
        );


        // -----------------------------------------------
        // DELETE IMAGE RECORDS
        // -----------------------------------------------

        await ProductImage.deleteByProductId(
            id,
            connection
        );


        // -----------------------------------------------
        // DELETE PRODUCT
        // -----------------------------------------------

        await Product.delete(
            id,
            connection
        );


        // -----------------------------------------------
        // COMMIT
        // -----------------------------------------------

        await connection.commit();


        console.log(
            `✅ Product ${id} deleted successfully`
        );


        return true;


    } catch (error) {

        await connection.rollback();


        console.error(
            "❌ DELETE PRODUCT ERROR:",
            error
        );


        throw error;


    } finally {

        connection.release();
    }
};


// =====================================================
// GET PRODUCT BY ID
// =====================================================

exports.getProductById = async (
    id
) => {

    const product =
        await Product.findById(id);


    if (!product) {
        return null;
    }


    // -----------------------------------------------
    // GALLERY
    // -----------------------------------------------

    const gallery =
        await ProductImage.getImages(id);


    product.gallery =
        gallery;


    // -----------------------------------------------
    // COLORS + SIZES
    // -----------------------------------------------

    const options =
        await getProductOptions(id);


    product.colors =
        options.colors;


    product.sizes =
        options.sizes;


    return product;
};


// =====================================================
// GET ALL PRODUCTS
// =====================================================

exports.getAllProducts = async (
    query = {}
) => {

    const {

        page = 1,

        limit = 1000,

        keyword = "",

        category,

        brand,

        sort = "latest"

    } = query;


    const safePage =
        Math.max(
            Number(page) || 1,
            1
        );


    const safeLimit =
        Math.min(
            Math.max(
                Number(limit) || 1000,
                1
            ),
            1000
        );


    const result =
        await Product.findAll({

            page:
                safePage,

            limit:
                safeLimit,

            keyword,

            category,

            brand,

            sort
        });


    // -----------------------------------------------
    // LOAD OPTIONS FOR ALL PRODUCTS
    // -----------------------------------------------

    if (
        result.length > 0
    ) {

        const productIds =
            result.map(
                (product) =>
                    product.id
            );


        const placeholders =
            productIds
                .map(() => "?")
                .join(",");


        const [optionRows] =
            await db.query(
                `
                SELECT
                    product_id,
                    option_type,
                    option_value
                FROM product_options
                WHERE product_id IN (${placeholders})
                ORDER BY id ASC
                `,
                productIds
            );


        // -------------------------------------------
        // ATTACH OPTIONS
        // -------------------------------------------

        result.forEach(
            (product) => {

                const productOptions =
                    optionRows.filter(
                        (option) =>
                            Number(
                                option.product_id
                            ) ===
                            Number(
                                product.id
                            )
                    );


                product.colors =
                    productOptions
                        .filter(
                            (option) =>
                                option.option_type ===
                                "color"
                        )
                        .map(
                            (option) =>
                                option.option_value
                        );


                product.sizes =
                    productOptions
                        .filter(
                            (option) =>
                                option.option_type ===
                                "size"
                        )
                        .map(
                            (option) =>
                                option.option_value
                        );
            }
        );
    }


    return result;
};


// =====================================================
// SEARCH PRODUCTS
// =====================================================

exports.searchProducts = async (
    keyword
) => {

    const result =
        await Product.findAll({

            page: 1,

            limit: 1000,

            keyword,

            sort: "latest"

        });


    // -----------------------------------------------
    // LOAD OPTIONS
    // -----------------------------------------------

    if (
        result.length > 0
    ) {

        const productIds =
            result.map(
                (product) =>
                    product.id
            );


        const placeholders =
            productIds
                .map(() => "?")
                .join(",");


        const [optionRows] =
            await db.query(
                `
                SELECT
                    product_id,
                    option_type,
                    option_value
                FROM product_options
                WHERE product_id IN (${placeholders})
                ORDER BY id ASC
                `,
                productIds
            );


        result.forEach(
            (product) => {

                product.colors =
                    optionRows
                        .filter(
                            (option) =>
                                Number(
                                    option.product_id
                                ) ===
                                Number(
                                    product.id
                                ) &&
                                option.option_type ===
                                "color"
                        )
                        .map(
                            (option) =>
                                option.option_value
                        );


                product.sizes =
                    optionRows
                        .filter(
                            (option) =>
                                Number(
                                    option.product_id
                                ) ===
                                Number(
                                    product.id
                                ) &&
                                option.option_type ===
                                "size"
                        )
                        .map(
                            (option) =>
                                option.option_value
                        );
            }
        );
    }


    return result;
};


// =====================================================
// FEATURED PRODUCTS
// =====================================================

exports.getFeaturedProducts = async () => {

    const products =
        await Product.findFeatured();


    // -----------------------------------------------
    // LOAD OPTIONS
    // -----------------------------------------------

    if (
        products.length > 0
    ) {

        const productIds =
            products.map(
                (product) =>
                    product.id
            );


        const placeholders =
            productIds
                .map(() => "?")
                .join(",");


        const [optionRows] =
            await db.query(
                `
                SELECT
                    product_id,
                    option_type,
                    option_value
                FROM product_options
                WHERE product_id IN (${placeholders})
                ORDER BY id ASC
                `,
                productIds
            );


        products.forEach(
            (product) => {

                product.colors =
                    optionRows
                        .filter(
                            (option) =>
                                Number(
                                    option.product_id
                                ) ===
                                Number(
                                    product.id
                                ) &&
                                option.option_type ===
                                "color"
                        )
                        .map(
                            (option) =>
                                option.option_value
                        );


                product.sizes =
                    optionRows
                        .filter(
                            (option) =>
                                Number(
                                    option.product_id
                                ) ===
                                Number(
                                    product.id
                                ) &&
                                option.option_type ===
                                "size"
                        )
                        .map(
                            (option) =>
                                option.option_value
                        );
            }
        );
    }


    return products;
};


// =====================================================
// RELATED PRODUCTS
// =====================================================

exports.getRelatedProducts = async (
    categoryId,
    productId
) => {

    const products =
        await Product.findRelated(
            categoryId,
            productId
        );


    // -----------------------------------------------
    // LOAD OPTIONS
    // -----------------------------------------------

    if (
        products.length > 0
    ) {

        const productIds =
            products.map(
                (product) =>
                    product.id
            );


        const placeholders =
            productIds
                .map(() => "?")
                .join(",");


        const [optionRows] =
            await db.query(
                `
                SELECT
                    product_id,
                    option_type,
                    option_value
                FROM product_options
                WHERE product_id IN (${placeholders})
                ORDER BY id ASC
                `,
                productIds
            );


        products.forEach(
            (product) => {

                product.colors =
                    optionRows
                        .filter(
                            (option) =>
                                Number(
                                    option.product_id
                                ) ===
                                Number(
                                    product.id
                                ) &&
                                option.option_type ===
                                "color"
                        )
                        .map(
                            (option) =>
                                option.option_value
                        );


                product.sizes =
                    optionRows
                        .filter(
                            (option) =>
                                Number(
                                    option.product_id
                                ) ===
                                Number(
                                    product.id
                                ) &&
                                option.option_type ===
                                "size"
                        )
                        .map(
                            (option) =>
                                option.option_value
                        );
            }
        );
    }


    return products;
};