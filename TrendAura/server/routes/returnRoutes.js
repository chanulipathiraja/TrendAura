
const express = require("express");
const router = express.Router();

const returnController = require("../controllers/returnController");
const { verifyToken } = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/adminMiddleware");

// Customer routes
router.post("/", verifyToken, returnController.createReturn);
router.get("/my", verifyToken, returnController.getMyReturns);

// Admin routes
router.get("/", verifyToken, isAdmin, returnController.getAllReturns);

router.patch(
  "/:id/status",
  verifyToken,
  isAdmin,
  returnController.updateReturnStatus
);

module.exports = router;
