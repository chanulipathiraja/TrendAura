
const Wishlist = require("../models/wishlistModel");

// Get authenticated user ID
const getUserId = (req) => {
    const id =
        req.user?.user_id ??
        req.user?.id ??
        req.user?.userId;

    return Number(id);
};


// ======================================
// GET CUSTOMER WISHLIST
// ======================================

exports.getWishlist = async (req, res) => {
    try {
        const userId = getUserId(req);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(401).json({
                success: false,
                message: "User authentication required."
            });
        }

        const wishlist = await Wishlist.findByUserId(userId);

        return res.status(200).json({
            success: true,
            count: wishlist.length,
            wishlist
        });

    } catch (error) {
        console.error("GET WISHLIST ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to load wishlist.",
            error: error.message
        });
    }
};


// ======================================
// ADD TO WISHLIST
// ======================================

exports.addToWishlist = async (req, res) => {
    try {
        const userId = getUserId(req);
        const productId = Number(req.body.productId);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(401).json({
                success: false,
                message: "User authentication required."
            });
        }

        if (!Number.isInteger(productId) || productId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid product ID is required."
            });
        }

        const wishlistId = await Wishlist.add(
            userId,
            productId
        );

        return res.status(200).json({
            success: true,
            message: "Product added to wishlist.",
            wishlistId
        });

    } catch (error) {
        console.error("ADD WISHLIST ERROR:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Failed to add product."
        });
    }
};


// ======================================
// REMOVE WISHLIST ITEM
// ======================================

exports.removeFromWishlist = async (req, res) => {
    try {
        const userId = getUserId(req);
        const wishlistId = Number(req.params.id);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(401).json({
                success: false,
                message: "User authentication required."
            });
        }

        if (!Number.isInteger(wishlistId) || wishlistId <= 0) {
            return res.status(400).json({
                success: false,
                message: "Valid wishlist ID is required."
            });
        }

        const affectedRows = await Wishlist.removeById(
            userId,
            wishlistId
        );

        if (!affectedRows) {
            return res.status(404).json({
                success: false,
                message: "Wishlist item not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Wishlist item removed."
        });

    } catch (error) {
        console.error("REMOVE WISHLIST ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to remove wishlist item.",
            error: error.message
        });
    }
};


// ======================================
// CLEAR WISHLIST
// ======================================

exports.clearWishlist = async (req, res) => {
    try {
        const userId = getUserId(req);

        if (!Number.isInteger(userId) || userId <= 0) {
            return res.status(401).json({
                success: false,
                message: "User authentication required."
            });
        }

        const deletedCount = await Wishlist.clear(userId);

        return res.status(200).json({
            success: true,
            message: "Wishlist cleared successfully.",
            deletedCount
        });

    } catch (error) {
        console.error("CLEAR WISHLIST ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to clear wishlist.",
            error: error.message
        });
    }
};


// ======================================
// ADMIN - GET ALL WISHLISTS
// ======================================

exports.getAllWishlists = async (req, res) => {
    try {
        const wishlist = await Wishlist.findAll();

        return res.status(200).json({
            success: true,
            count: wishlist.length,
            wishlist
        });

    } catch (error) {
        console.error("ADMIN WISHLIST ERROR:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to load admin wishlist.",
            error: error.message
        });
    }
};
