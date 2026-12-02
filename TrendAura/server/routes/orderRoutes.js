
const express = require("express");
const router = express.Router();

const orderController = require("../controllers/orderController");

// Customer checkout
router.post("/", orderController.createOrder);

// Admin - get all orders
router.get("/", orderController.getAllOrders);

module.exports = router;
