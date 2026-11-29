
const express = require("express");
const router = express.Router();

const {
    getWishlist,
    addToWishlist,
    removeFromWishlist,
    clearWishlist,
    getAllWishlists
} = require("../controllers/wishlistController");

const { verifyToken } = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/adminMiddleware");

// Customer routes
router.get("/", verifyToken, getWishlist);
router.post("/", verifyToken, addToWishlist);

// Admin route
router.get(
    "/admin/all",
    verifyToken,
    isAdmin,
    getAllWishlists
);

// Clear wishlist
router.delete("/clear", verifyToken, clearWishlist);

// Remove one wishlist item
router.delete("/:id", verifyToken, removeFromWishlist);

module.exports = router;
