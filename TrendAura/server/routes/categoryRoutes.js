const express = require("express");
const router = express.Router();

const categoryController = require("../controllers/categoryController");
const { verifyToken } = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/adminMiddleware");

// Public Routes
router.get("/", categoryController.getAll);
router.get("/:id", categoryController.getById);

// Admin Routes
router.post("/", verifyToken, isAdmin, categoryController.create);
router.put("/:id", verifyToken, isAdmin, categoryController.update);
router.delete("/:id", verifyToken, isAdmin, categoryController.remove);

module.exports = router;