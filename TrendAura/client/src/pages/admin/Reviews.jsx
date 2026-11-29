import { useEffect, useMemo, useState } from "react";
import {
  FiStar,
  FiSearch,
  FiCheck,
  FiTrash2,
  FiUser,
  FiPackage,
  FiCalendar,
  FiMessageSquare,
  FiClock,
  FiX,
} from "react-icons/fi";

import "./Reviews.css";

function Reviews() {
  const [reviews, setReviews] = useState([]);
  const [search, setSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const API_BASE = "http://localhost:5000/api";

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [busyId, setBusyId] = useState(null);

  // Load reviews from MySQL through the backend API
  const loadReviews = async () => {
    setLoading(true);
    setLoadError("");

    try {
      const response = await fetch(`${API_BASE}/reviews/admin`);
      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || `Failed to load reviews (HTTP ${response.status})`);
      }

      setReviews(Array.isArray(data.reviews) ? data.reviews : []);
    } catch (error) {
      console.error("Admin reviews load error:", error);
      setLoadError(
        error.message === "Failed to fetch"
          ? "Cannot connect to TrendAura server. Please check that backend is running on port 5000."
          : error.message || "Failed to load reviews."
      );
      setReviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  // Update review status in MySQL
  const handleApprove = async (id) => {
    setActionError("");
    setBusyId(id);

    try {
      const response = await fetch(
        `${API_BASE}/reviews/admin/${encodeURIComponent(id)}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: "Approved" }),
        }
      );

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || `Could not approve review (HTTP ${response.status})`);
      }

      await loadReviews();
    } catch (error) {
      console.error("Approve review error:", error);
      setActionError(error.message || "Failed to approve review.");
    } finally {
      setBusyId(null);
    }
  };

  // Delete review from MySQL
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to permanently delete this review?"
    );
    if (!confirmDelete) return;

    setActionError("");
    setBusyId(id);

    try {
      const response = await fetch(
        `${API_BASE}/reviews/admin/${encodeURIComponent(id)}`,
        { method: "DELETE" }
      );

      const data = await response.json();

      if (!response.ok || data.success === false) {
        throw new Error(data.message || `Could not delete review (HTTP ${response.status})`);
      }

      await loadReviews();
    } catch (error) {
      console.error("Delete review error:", error);
      setActionError(error.message || "Failed to delete review.");
    } finally {
      setBusyId(null);
    }
  };

  // =====================================================
  // FILTER REVIEWS
  // =====================================================

  const filteredReviews = useMemo(() => {
    return reviews.filter((review) => {
      const customerName =
        review.customer_name ||
        review.customerName ||
        review.userName ||
        review.name ||
        "";

      const email =
        review.email ||
        review.customerEmail ||
        "";

      const productName =
        review.product_name ||
        review.productName ||
        review.product ||
        "";

      const comment =
        review.review_text ||
        review.review ||
        review.comment ||
        review.message ||
        "";

      const rating = Number(review.rating || 0);

      const status =
        review.status ||
        (review.approved ? "Approved" : "Pending");

      const searchText = `
        ${customerName}
        ${email}
        ${productName}
        ${comment}
      `.toLowerCase();

      const matchesSearch =
        searchText.includes(search.toLowerCase());

      const matchesRating =
        ratingFilter === "all" ||
        rating === Number(ratingFilter);

      const matchesStatus =
        statusFilter === "all" ||
        status.toLowerCase() ===
          statusFilter.toLowerCase();

      return (
        matchesSearch &&
        matchesRating &&
        matchesStatus
      );
    });
  }, [
    reviews,
    search,
    ratingFilter,
    statusFilter,
  ]);

  // =====================================================
  // STATISTICS
  // =====================================================

  const totalReviews = reviews.length;

  const approvedReviews = reviews.filter((review) => {
    const status =
      review.status ||
      (review.approved ? "Approved" : "Pending");

    return status === "Approved";
  }).length;

  const pendingReviews = reviews.filter((review) => {
    const status =
      review.status ||
      (review.approved ? "Approved" : "Pending");

    return status === "Pending";
  }).length;

  const averageRating =
    totalReviews > 0
      ? (
          reviews.reduce(
            (total, review) =>
              total + Number(review.rating || 0),
            0
          ) / totalReviews
        ).toFixed(1)
      : "0.0";

  // =====================================================
  // RATING STARS
  // =====================================================

  const renderStars = (rating) => {
    const value = Number(rating || 0);

    return (
      <div className="reviews-stars">
        {[1, 2, 3, 4, 5].map((star) => (
          <FiStar
            key={star}
            className={
              star <= value
                ? "review-star filled"
                : "review-star"
            }
          />
        ))}
      </div>
    );
  };

  // =====================================================
  // DATE FORMAT
  // =====================================================

  const formatDate = (date) => {
    if (!date) return "No date";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // =====================================================
  // CUSTOMER INITIAL
  // =====================================================

  const getInitial = (name) => {
    if (!name) return "U";

    return name
      .trim()
      .charAt(0)
      .toUpperCase();
  };

  // =====================================================
  // RENDER
  // =====================================================

  return (
    <div className="reviews-page">

      {/* =================================================
          HEADER
      ================================================= */}

      <div className="reviews-header">

        <div>
          <span className="reviews-eyebrow">
            CUSTOMER FEEDBACK
          </span>

          <h1>Reviews</h1>

          <p>
            Manage and moderate customer product reviews.
          </p>
        </div>

      </div>


      {/* =================================================
          STATISTICS
      ================================================= */}

      <div className="reviews-stats">

        {/* TOTAL */}

        <div className="review-stat-card">

          <div className="review-stat-icon purple">
            <FiMessageSquare />
          </div>

          <div>
            <span>Total Reviews</span>
            <strong>{totalReviews}</strong>
          </div>

        </div>


        {/* AVERAGE */}

        <div className="review-stat-card">

          <div className="review-stat-icon yellow">
            <FiStar />
          </div>

          <div>
            <span>Average Rating</span>

            <strong>
              {averageRating}
              <small>/ 5</small>
            </strong>
          </div>

        </div>


        {/* PENDING */}

        <div className="review-stat-card">

          <div className="review-stat-icon orange">
            <FiClock />
          </div>

          <div>
            <span>Pending</span>
            <strong>{pendingReviews}</strong>
          </div>

        </div>


        {/* APPROVED */}

        <div className="review-stat-card">

          <div className="review-stat-icon green">
            <FiCheck />
          </div>

          <div>
            <span>Approved</span>
            <strong>{approvedReviews}</strong>
          </div>

        </div>

      </div>


      {/* =================================================
          REVIEW MANAGEMENT CARD
      ================================================= */}

      <div className="reviews-management">

        {/* TOOLBAR */}

        <div className="reviews-toolbar">

          {/* SEARCH */}

          <div className="reviews-search">

            <FiSearch />

            <input
              type="text"
              placeholder="Search customer, product or review..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="clear-search"
              >
                <FiX />
              </button>
            )}

          </div>


          {/* FILTERS */}

          <div className="reviews-filters">

            <select
              value={ratingFilter}
              onChange={(e) =>
                setRatingFilter(e.target.value)
              }
            >
              <option value="all">
                All Ratings
              </option>

              <option value="5">
                ⭐ 5 Stars
              </option>

              <option value="4">
                ⭐ 4 Stars
              </option>

              <option value="3">
                ⭐ 3 Stars
              </option>

              <option value="2">
                ⭐ 2 Stars
              </option>

              <option value="1">
                ⭐ 1 Star
              </option>
            </select>


            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value)
              }
            >
              <option value="all">
                All Status
              </option>

              <option value="Pending">
                Pending
              </option>

              <option value="Approved">
                Approved
              </option>

              <option value="Rejected">
                Rejected
              </option>
            </select>

          </div>

        </div>


        {/* RESULT COUNT */}

        <div className="reviews-result-bar">
          <span>
            <strong>
              {filteredReviews.length}
            </strong>{" "}
            review
            {filteredReviews.length !== 1
              ? "s"
              : ""}{" "}
            found
          </span>
        </div>


        {/* =================================================
            REVIEWS LIST
        ================================================= */}

        {actionError && (
          <div role="alert" className="reviews-api-error">
            {actionError}
          </div>
        )}

        {loading ? (
          <div className="reviews-empty">
            <h2>Loading reviews...</h2>
            <p>Please wait while reviews are loaded from the database.</p>
          </div>
        ) : loadError ? (
          <div className="reviews-empty">
            <h2>Could not load reviews</h2>
            <p>{loadError}</p>
            <button type="button" className="clear-filters-btn" onClick={loadReviews}>
              Try Again
            </button>
          </div>
        ) : filteredReviews.length > 0 ? (

          <div className="reviews-list">

            {filteredReviews.map((review) => {

              const customerName =
                review.customer_name ||
                review.customerName ||
                review.userName ||
                review.name ||
                "Customer";

              const email =
                review.email ||
                review.customerEmail ||
                "";

              const productName =
                review.product_name ||
                review.productName ||
                review.product ||
                "Product";

              const comment =
                review.review_text ||
                review.review ||
                review.comment ||
                review.message ||
                "No review message.";

              const rating =
                Number(review.rating || 0);

              const status =
                review.status ||
                (review.approved
                  ? "Approved"
                  : "Pending");

              const reviewId =
                review.review_id ||
                review.id ||
                review._id ||
                `${customerName}-${productName}`;

              return (
                <div
                  className="review-item"
                  key={reviewId}
                >

                  {/* CUSTOMER */}

                  <div className="review-customer">

                    <div className="customer-avatar">
                      {getInitial(customerName)}
                    </div>

                    <div className="customer-info">

                      <h3>
                        {customerName}
                      </h3>

                      {email && (
                        <span>
                          {email}
                        </span>
                      )}

                    </div>

                  </div>


                  {/* REVIEW CONTENT */}

                  <div className="review-content">

                    <div className="review-product">

                      <FiPackage />

                      <strong>
                        {productName}
                      </strong>

                    </div>

                    {renderStars(rating)}

                    <p>
                      {comment}
                    </p>

                    <div className="review-date">

                      <FiCalendar />

                      {formatDate(
                        review.date ||
                        review.createdAt ||
                        review.created_at
                      )}

                    </div>

                  </div>


                  {/* STATUS + ACTIONS */}

                  <div className="review-actions">

                    <span
                      className={
                        status === "Approved"
                          ? "review-status approved"
                          : "review-status pending"
                      }
                    >
                      <span className="status-dot"></span>
                      {status}
                    </span>


                    <div className="review-buttons">

                      {status !== "Approved" && (
                        <button
                          type="button"
                          className="approve-review-btn"
                          disabled={busyId === reviewId}
                          onClick={() => handleApprove(reviewId)}
                        >
                          <FiCheck />
                          {busyId === reviewId ? "Updating..." : "Approve"}
                        </button>
                      )}

                      <button
                        type="button"
                        className="delete-review-btn"
                        disabled={busyId === reviewId}
                        onClick={() => handleDelete(reviewId)}
                      >
                        <FiTrash2 />
                        {busyId === reviewId ? "Working..." : "Delete"}
                      </button>

                    </div>

                  </div>

                </div>
              );
            })}

          </div>

        ) : (

          /* =================================================
             EMPTY STATE
          ================================================= */

          <div className="reviews-empty">

            <div className="reviews-empty-icon">
              <FiStar />
            </div>

            <h2>
              {reviews.length === 0
                ? "No reviews yet"
                : "No reviews found"}
            </h2>

            <p>
              {reviews.length === 0
                ? "Customer reviews will appear here once they submit feedback."
                : "Try changing your search or filter options."}
            </p>

            {reviews.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setRatingFilter("all");
                  setStatusFilter("all");
                }}
                className="clear-filters-btn"
              >
                Clear Filters
              </button>
            )}

          </div>

        )}

      </div>

    </div>
  );
}

export default Reviews;