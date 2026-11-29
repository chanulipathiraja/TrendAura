const express = require("express");
const router = express.Router();

const productController = require("../controllers/productController");

const upload = require("../config/multer");

const { verifyToken } = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/adminMiddleware");

const {
    productValidationRules,
    validate
} = require("../validators/productValidator");

// ==========================================
// Public Routes
// ==========================================

// Get All Products
router.get("/", productController.getAll);

// Search Products
router.get("/search", productController.search);

// Featured Products
router.get("/featured", productController.featured);

// Product Details
router.get("/:id", productController.getById);

// Related Products
router.get(
    "/related/:category/:id",
    productController.related
);

// ==========================================
// Admin Routes
// ==========================================

// Create Product
router.post(
    "/",
    verifyToken,
    isAdmin,

    upload.fields([
        {
            name: "thumbnail",
            maxCount: 1
        },
        {
            name: "gallery",
            maxCount: 5
        }
    ]),

    productValidationRules,

    validate,

    productController.create
);

// Update Product
router.put(
    "/:id",
    verifyToken,
    isAdmin,

    upload.fields([
        {
            name: "thumbnail",
            maxCount: 1
        },
        {
            name: "gallery",
            maxCount: 5
        }
    ]),

    productValidationRules,

    validate,

    productController.update
);

// Delete Product
router.delete(
    "/:id",
    verifyToken,
    isAdmin,
    productController.remove
);

module.exports = router;