
const { db } = require("../config/db");

// =====================================================
// 1. CREATE CUSTOMER REVIEW
// =====================================================
exports.createReview = async (req, res) => {
  try {
    const {
      product_id,
      user_id,
      customer_id,
      customer_name,
      rating,
      review_title,
      review_text,
    } = req.body;

    const productId = Number(product_id);
    const numericRating = Number(rating);
    const name = String(customer_name || "").trim();
    const text = String(review_text || req.body.review || "").trim();
    const title = String(review_title || "").trim();

    if (!productId || !name || !text || !numericRating) {
      return res.status(400).json({
        success: false,
        message:
          "Product, customer name, rating and review are required.",
      });
    }

    if (
      !Number.isInteger(numericRating) ||
      numericRating < 1 ||
      numericRating > 5
    ) {
      return res.status(400).json({
        success: false,
        message: "Rating must be between 1 and 5.",
      });
    }

    // Check product exists
    const [products] = await db.query(
      "SELECT product_id FROM products WHERE product_id = ?",
      [productId]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    // Insert review
    const [result] = await db.query(
      `INSERT INTO reviews
      (
        user_id,
        product_id,
        customer_id,
        customer_name,
        rating,
        review,
        review_title,
        review_text,
        status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Pending')`,
      [
        user_id || null,
        productId,
        customer_id || null,
        name,
        numericRating,
        text,
        title || null,
        text,
      ]
    );

    return res.status(201).json({
      success: true,
      message:
        "Review submitted successfully. Waiting for admin approval.",
      review_id: result.insertId,
      status: "Pending",
    });
  } catch (error) {
    console.error("Create Review Error:", error);

    return res.status(500).json({
      success: false,
      message:
        error.sqlMessage ||
        error.message ||
        "Failed to submit review.",
    });
  }
};

// =====================================================
// 2. GET APPROVED REVIEWS FOR PRODUCT
// =====================================================
exports.getProductReviews = async (req, res) => {
  try {
    const productId = Number(req.params.productId);

    if (!productId) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const [reviews] = await db.query(
      `SELECT
        review_id,
        product_id,
        customer_name,
        rating,
        review_title,
        COALESCE(NULLIF(review_text, ''), review)
          AS review_text,
        created_at
      FROM reviews
      WHERE product_id = ?
      AND status = 'Approved'
      ORDER BY created_at DESC`,
      [productId]
    );

    // Rating summary
    const [summaryRows] = await db.query(
      `SELECT
        COUNT(*) AS review_count,
        COALESCE(AVG(rating), 0) AS average_rating
      FROM reviews
      WHERE product_id = ?
      AND status = 'Approved'`,
      [productId]
    );

    const reviewCount = Number(
      summaryRows[0].review_count || 0
    );

    const averageRating = Number(
      summaryRows[0].average_rating || 0
    ).toFixed(1);

    return res.status(200).json({
      success: true,
      reviews,
      review_count: reviewCount,
      total_reviews: reviewCount,
      average_rating: averageRating,
    });
  } catch (error) {
    console.error("Get Product Reviews Error:", error);

    return res.status(500).json({
      success: false,
      message:
        error.sqlMessage ||
        error.message ||
        "Failed to load product reviews.",
    });
  }
};

// =====================================================
// 3. GET ALL REVIEWS FOR ADMIN
// =====================================================
exports.getAdminReviews = async (req, res) => {
  try {
    const { status } = req.query;

    let sql = `
      SELECT
        review_id,
        user_id,
        product_id,
        customer_id,
        customer_name,
        rating,
        review_title,
        COALESCE(NULLIF(review_text, ''), review)
          AS review_text,
        status,
        created_at,
        CONCAT('Product #', product_id)
          AS product_name
      FROM reviews
    `;

    const params = [];

    // Filter by status
    if (
      status &&
      ["Pending", "Approved", "Rejected"].includes(status)
    ) {
      sql += " WHERE status = ?";
      params.push(status);
    }

    sql += " ORDER BY created_at DESC";

    const [reviews] = await db.query(sql, params);

    // Admin statistics
    const [statsRows] = await db.query(`
      SELECT
        COUNT(*) AS total_reviews,
        COALESCE(
          SUM(status = 'Pending'), 0
        ) AS pending_reviews,
        COALESCE(
          SUM(status = 'Approved'), 0
        ) AS approved_reviews,
        COALESCE(
          SUM(status = 'Rejected'), 0
        ) AS rejected_reviews,
        COALESCE(AVG(rating), 0) AS average_rating
      FROM reviews
    `);

    return res.status(200).json({
      success: true,
      reviews,
      stats: statsRows[0],
    });
  } catch (error) {
    console.error("Get Admin Reviews Error:", error);

    return res.status(500).json({
      success: false,
      message:
        error.sqlMessage ||
        error.message ||
        "Failed to load admin reviews.",
    });
  }
};

// =====================================================
// 4. UPDATE REVIEW STATUS
// =====================================================
exports.updateReviewStatus = async (req, res) => {
  try {
    const reviewId = Number(req.params.reviewId);
    const { status } = req.body;

    const allowedStatuses = [
      "Pending",
      "Approved",
      "Rejected",
    ];

    if (
      !reviewId ||
      !allowedStatuses.includes(status)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID or status.",
      });
    }

    const [result] = await db.query(
      "UPDATE reviews SET status = ? WHERE review_id = ?",
      [status, reviewId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: `Review ${status.toLowerCase()} successfully.`,
    });
  } catch (error) {
    console.error("Update Review Status Error:", error);

    return res.status(500).json({
      success: false,
      message:
        error.sqlMessage ||
        error.message ||
        "Failed to update review status.",
    });
  }
};

// =====================================================
// 5. DELETE REVIEW
// =====================================================
exports.deleteReview = async (req, res) => {
  try {
    const reviewId = Number(req.params.reviewId);

    if (!reviewId) {
      return res.status(400).json({
        success: false,
        message: "Invalid review ID.",
      });
    }

    const [result] = await db.query(
      "DELETE FROM reviews WHERE review_id = ?",
      [reviewId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: "Review not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Review deleted successfully.",
    });
  } catch (error) {
    console.error("Delete Review Error:", error);

    return res.status(500).json({
      success: false,
      message:
        error.sqlMessage ||
        error.message ||
        "Failed to delete review.",
    });
  }
};
