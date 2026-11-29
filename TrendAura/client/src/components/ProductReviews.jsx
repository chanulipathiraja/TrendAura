import { useCallback, useEffect, useState } from "react";
import "./ProductReviews.css";

const API_BASE = "http://localhost:5000/api";

const emptyForm = {
  customer_name: "",
  rating: 5,
  review_title: "",
  review_text: "",
};

function ProductReviews({ productId }) {
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({
    total_reviews: 0,
    average_rating: 0,
  });

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [message, setMessage] = useState("");
  const [form, setForm] = useState(emptyForm);

  const fetchReviews = useCallback(async () => {
    if (!productId) {
      setLoadError("Product ID is missing. Reviews cannot be loaded.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadError("");

    try {
      const response = await fetch(
        `${API_BASE}/reviews/product/${encodeURIComponent(productId)}`
      );

      // Read as text first so a non-JSON backend error is also handled.
      const responseText = await response.text();
      let data;

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(
          `Backend returned an invalid response (HTTP ${response.status}).`
        );
      }

      if (!response.ok) {
        throw new Error(
          data.message || `Unable to load reviews (HTTP ${response.status}).`
        );
      }

      if (data.success === false) {
        throw new Error(data.message || "Backend could not load reviews.");
      }

      const loadedReviews = Array.isArray(data.reviews)
        ? data.reviews
        : [];

      setReviews(loadedReviews);

      // Controller returns review_count; support total_reviews too.
      setSummary({
        total_reviews: Number(
          data.review_count ?? data.total_reviews ?? loadedReviews.length
        ),
        average_rating: Number(data.average_rating || 0),
      });
    } catch (error) {
      console.error("Customer reviews GET error:", error);
      setLoadError(
        error.message === "Failed to fetch"
          ? "Cannot connect to TrendAura backend. Check that server is running on port 5000 and CORS is enabled."
          : error.message || "Reviews could not be loaded. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [productId]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((previous) => ({ ...previous, [name]: value }));
  };

  const handleRating = (rating) => {
    setForm((previous) => ({ ...previous, rating }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitError("");
    setMessage("");

    if (!productId) {
      setSubmitError("Product ID is missing. Please reopen this product.");
      return;
    }

    if (!form.customer_name.trim()) {
      setSubmitError("Please enter your name.");
      return;
    }

    if (!form.review_text.trim()) {
      setSubmitError("Please write your review.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch(`${API_BASE}/reviews`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          product_id: Number(productId),
          customer_name: form.customer_name.trim(),
          rating: Number(form.rating),
          review_title: form.review_title.trim(),
          review_text: form.review_text.trim(),
        }),
      });

      const responseText = await response.text();
      let data;

      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch {
        throw new Error(
          `Backend returned an invalid response (HTTP ${response.status}).`
        );
      }

      if (!response.ok || data.success === false) {
        throw new Error(
          data.message || `Review submission failed (HTTP ${response.status}).`
        );
      }

      setMessage(
        data.message ||
          "Thank you! Your review was submitted and is waiting for admin approval."
      );
      setForm(emptyForm);
    } catch (error) {
      console.error("Customer review POST error:", error);
      setSubmitError(
        error.message === "Failed to fetch"
          ? "Cannot connect to the backend. Please check the server and try again."
          : error.message || "Unable to submit your review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const averageRating = Math.max(
    0,
    Math.min(5, Number(summary.average_rating || 0))
  );
  const totalReviews = Number(summary.total_reviews || 0);

  const ratingCounts = [5, 4, 3, 2, 1].map((rating) =>
    reviews.filter((review) => Number(review.rating) === rating).length
  );

  const getRatingPercentage = (count) =>
    reviews.length ? (count / reviews.length) * 100 : 0;

  const formatDate = (date) => {
    if (!date) return "";
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "";
    return parsed.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <section className="tr-reviews-section">
      <div className="tr-reviews-container">
        <div className="tr-reviews-heading">
          <span className="tr-reviews-eyebrow">CUSTOMER FEEDBACK</span>
          <h2>Customer Reviews</h2>
          <p>Discover what our customers think about this product.</p>
        </div>

        <div className="tr-reviews-summary">
          <div className="tr-rating-overview">
            <h3>
              {averageRating.toFixed(1)}
              <span>/ 5</span>
            </h3>
            <div className="tr-summary-stars">
              {"★".repeat(Math.round(averageRating))}
              {"☆".repeat(5 - Math.round(averageRating))}
            </div>
            <p>
              Based on {totalReviews}{" "}
              {totalReviews === 1 ? "review" : "reviews"}
            </p>
          </div>

          <div className="tr-rating-breakdown">
            {[5, 4, 3, 2, 1].map((rating, index) => (
              <div className="tr-rating-row" key={rating}>
                <span>{rating} ★</span>
                <div className="tr-rating-progress">
                  <div
                    className="tr-rating-progress-fill"
                    style={{ width: `${getRatingPercentage(ratingCounts[index])}%` }}
                  />
                </div>
                <span>{ratingCounts[index]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="tr-reviews-content">
          <div className="tr-reviews-list">
            <div className="tr-reviews-list-heading">
              <h3>Customer Experiences</h3>
              <span>
                {totalReviews} {totalReviews === 1 ? "review" : "reviews"}
              </span>
            </div>

            {loading ? (
              <div className="tr-reviews-loading">
                <div className="tr-review-spinner" />
                <p>Loading customer reviews...</p>
              </div>
            ) : loadError ? (
              <div className="tr-reviews-empty">
                <p>{loadError}</p>
                <button type="button" onClick={fetchReviews}>
                  Try Again
                </button>
              </div>
            ) : reviews.length === 0 ? (
              <div className="tr-reviews-empty">
                <div className="tr-empty-star">☆</div>
                <h4>No reviews yet</h4>
                <p>Be the first to share your experience with this product.</p>
              </div>
            ) : (
              reviews.map((review) => {
                const rating = Math.max(0, Math.min(5, Number(review.rating) || 0));
                return (
                  <article className="tr-review-card" key={review.review_id}>
                    <div className="tr-review-top">
                      <div className="tr-review-avatar">
                        {review.customer_name
                          ? review.customer_name.charAt(0).toUpperCase()
                          : "C"}
                      </div>
                      <div className="tr-review-customer">
                        <h4>{review.customer_name || "Customer"}</h4>
                        <span>Customer review</span>
                      </div>
                      <time className="tr-review-date">
                        {formatDate(review.created_at)}
                      </time>
                    </div>
                    <div className="tr-review-stars">
                      {"★".repeat(rating)}
                      {"☆".repeat(5 - rating)}
                    </div>
                    {review.review_title && (
                      <h5 className="tr-review-title">{review.review_title}</h5>
                    )}
                    <p className="tr-review-text">{review.review_text}</p>
                  </article>
                );
              })
            )}
          </div>

          <div className="tr-review-form-wrapper">
            <div className="tr-review-form-heading">
              <span className="tr-reviews-eyebrow">SHARE YOUR EXPERIENCE</span>
              <h3>Write a Review</h3>
              <p>Your feedback helps other customers make better decisions.</p>
            </div>

            {message && (
              <div className="tr-review-success">
                <span>✓</span>
                <p>{message}</p>
              </div>
            )}

            {submitError && (
              <div className="tr-review-error">{submitError}</div>
            )}

            <form className="tr-review-form" onSubmit={handleSubmit}>
              <label>Your Rating</label>
              <div className="tr-review-rating-select">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    className={star <= Number(form.rating) ? "tr-star-selected" : ""}
                    onClick={() => handleRating(star)}
                    aria-label={`${star} star rating`}
                  >
                    ★
                  </button>
                ))}
                <span>{form.rating} out of 5</span>
              </div>

              <label htmlFor="review-customer-name">Your Name</label>
              <input
                id="review-customer-name"
                type="text"
                name="customer_name"
                placeholder="Enter your name"
                value={form.customer_name}
                onChange={handleChange}
                maxLength={150}
                required
              />

              <label htmlFor="review-title">Review Title</label>
              <input
                id="review-title"
                type="text"
                name="review_title"
                placeholder="Summarize your experience"
                value={form.review_title}
                onChange={handleChange}
                maxLength={200}
              />

              <label htmlFor="review-text">Your Review</label>
              <textarea
                id="review-text"
                name="review_text"
                placeholder="Tell us about the product quality, experience..."
                value={form.review_text}
                onChange={handleChange}
                rows={5}
                maxLength={5000}
                required
              />

              <button
                type="submit"
                className="tr-review-submit"
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Submit Review"}
              </button>

              <p className="tr-review-note">
                Reviews are checked before appearing publicly.
              </p>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ProductReviews;
