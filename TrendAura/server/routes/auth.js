const express = require("express");

const {
  register,
  login,
  getProfile,
  updateProfile,
  getCustomers,
  deleteCustomer,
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

// =====================================================
// CUSTOMER MANAGEMENT
// =====================================================

router.get("/customers", getCustomers);

router.delete("/customers/:id", deleteCustomer);


module.exports = router;