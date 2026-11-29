const express = require("express");
const router = express.Router();

const brandController = require("../controllers/brandController");
const { verifyToken } = require("../middleware/authMiddleware");
const { isAdmin } = require("../middleware/adminMiddleware");

// Public
router.get("/", brandController.getAll);
router.get("/:id", brandController.getById);

// Admin
router.post("/", verifyToken, isAdmin, brandController.create);
router.put("/:id", verifyToken, isAdmin, brandController.update);
router.delete("/:id", verifyToken, isAdmin, brandController.remove);

module.exports = router;