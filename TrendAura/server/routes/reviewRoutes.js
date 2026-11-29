const express = require("express");
const router = express.Router();

const reviewController = require("../controllers/reviewController");

// ============================================
// CUSTOMER REVIEW ROUTES
// ============================================

// Submit a new review
router.post("/", reviewController.createReview);

// Get approved reviews for a product
router.get(
  "/product/:productId",
  reviewController.getProductReviews
);


// ============================================
// ADMIN REVIEW ROUTES
// ============================================

// Get all reviews for admin
// Optional: ?status=Pending
// Optional: ?status=Approved
// Optional: ?status=Rejected
router.get(
  "/admin",
  reviewController.getAdminReviews
);

// Update review status
router.patch(
  "/admin/:reviewId/status",
  reviewController.updateReviewStatus
);

// Delete review
router.delete(
  "/admin/:reviewId",
  reviewController.deleteReview
);

module.exports = router;