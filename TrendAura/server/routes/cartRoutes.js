
const express = require("express");
const router = express.Router();

const { db } = require("../config/db");
const { verifyToken } = require("../middleware/authMiddleware");

// ==========================================
// ADD PRODUCT TO CART
// POST /api/cart
// ==========================================

router.post("/", verifyToken, async (req, res) => {
    try {
        const { product_id, quantity = 1 } = req.body;

        // Get logged-in user ID
        const user_id =
            req.user?.user_id ??
            req.user?.id ??
            req.user?.userId;

        if (!user_id) {
            return res.status(401).json({
                success: false,
                message: "User authentication failed"
            });
        }

        // Validate product ID
        if (!product_id) {
            return res.status(400).json({
                success: false,
                message: "Product ID is required"
            });
        }

        // Validate quantity
        const qty = Number(quantity);

        if (!Number.isInteger(qty) || qty <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid quantity"
            });
        }

        // ==========================================
        // CHECK PRODUCT STATUS AND STOCK
        // ==========================================

        const [products] = await db.query(
            `SELECT product_id, name, stock, status
             FROM products
             WHERE product_id = ?`,
            [product_id]
        );

        if (products.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        const product = products[0];

        // Block inactive products
        if (product.status !== "Active") {
            return res.status(400).json({
                success: false,
                message: "This product is inactive and cannot be added to cart"
            });
        }

        // Block out-of-stock products
        if (Number(product.stock) <= 0) {
            return res.status(400).json({
                success: false,
                message: "This product is out of stock"
            });
        }

        // ==========================================
        // FIND OR CREATE CUSTOMER CART
        // ==========================================

        const [carts] = await db.query(
            `SELECT cart_id
             FROM cart
             WHERE user_id = ?
             LIMIT 1`,
            [user_id]
        );

        let cart_id;

        if (carts.length > 0) {
            cart_id = carts[0].cart_id;
        } else {
            const [cartResult] = await db.query(
                `INSERT INTO cart (user_id)
                 VALUES (?)`,
                [user_id]
            );

            cart_id = cartResult.insertId;
        }

        // ==========================================
        // CHECK EXISTING CART ITEM
        // ==========================================

        const [cartItems] = await db.query(
            `SELECT cart_item_id, quantity
             FROM cart_items
             WHERE cart_id = ? AND product_id = ?`,
            [cart_id, product_id]
        );

        const currentQuantity =
            cartItems.length > 0
                ? Number(cartItems[0].quantity)
                : 0;

        const newQuantity = currentQuantity + qty;

        // Check available stock
        if (newQuantity > Number(product.stock)) {
            return res.status(400).json({
                success: false,
                message: "Not enough stock available"
            });
        }

        // ==========================================
        // UPDATE OR INSERT CART ITEM
        // ==========================================

        if (cartItems.length > 0) {
            await db.query(
                `UPDATE cart_items
                 SET quantity = ?
                 WHERE cart_item_id = ?`,
                [
                    newQuantity,
                    cartItems[0].cart_item_id
                ]
            );
        } else {
            await db.query(
                `INSERT INTO cart_items
                 (cart_id, product_id, quantity)
                 VALUES (?, ?, ?)`,
                [cart_id, product_id, qty]
            );
        }

        return res.status(200).json({
            success: true,
            message: "Product added to cart successfully",
            cart_id,
            product_id,
            quantity: newQuantity
        });

    } catch (error) {
        console.error("Add to cart error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to add product to cart"
        });
    }
});

module.exports = router;
