const express = require("express");

const {
    register,
    login,
    getProfile,
    updateProfile,
} = require("../controllers/authController");

const {
    verifyToken,
} = require("../middleware/authMiddleware");

const router = express.Router();

// ======================================
// PUBLIC
// ======================================

router.post(
    "/register",
    register
);

router.post(
    "/login",
    login
);

// ======================================
// PROTECTED
// ======================================

router.get(
    "/profile",
    verifyToken,
    getProfile
);

router.put(
    "/profile",
    verifyToken,
    updateProfile
);


module.exports = router;