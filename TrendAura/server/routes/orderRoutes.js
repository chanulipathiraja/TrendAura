const express = require("express");
const router = express.Router();

const orderController = require("../controllers/orderController");
const { verifyToken } = require("../middleware/authMiddleware");

router.post("/", verifyToken, orderController.createOrder);

router.get("/", verifyToken, orderController.getMyOrders);

router.get("/:id", verifyToken, orderController.getOrderById);

router.patch(
  "/:id/cancel",
  verifyToken,
  orderController.cancelMyOrder
);

router.delete(
  "/:id",
  verifyToken,
  orderController.hideMyOrder
);

module.exports = router;