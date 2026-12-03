
const express = require("express");

const {
  register,
  login,
  getProfile,
  updateProfile,
  getCustomers,
  deleteCustomer,
  changeAdminPassword,
} = require("../controllers/authController");

const {
  verifyToken,
} = require("../middleware/authMiddleware");

const router = express.Router();

// ======================================
// PUBLIC ROUTES
// ======================================

router.post("/register", register);

router.post("/login", login);





// ======================================
// PROTECTED ROUTES
// ======================================

router.get("/profile", verifyToken, getProfile);

router.put("/profile", verifyToken, updateProfile);

// ======================================
// CUSTOMER MANAGEMENT
// ======================================

router.get("/customers", getCustomers);

router.delete("/customers/:id", deleteCustomer);

// ======================================
// ADMIN CHANGE PASSWORD
// ======================================

router.put(
  "/admin/change-password",
  verifyToken,
  changeAdminPassword
);

module.exports = router;
