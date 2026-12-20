
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeftRight,
  Clock3,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Send,
  Inbox,
  GraduationCap,
  AlertCircle,
  Star,
  MessageSquare,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";
import "./MyExchanges.css";

function MyExchanges() {
  const { user } = useAuth();

  const [exchanges, setExchanges] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const [reviewedExchangeIds, setReviewedExchangeIds] = useState([]);
  const [reviewingId, setReviewingId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [reviewSubmitting, setReviewSubmitting] = useState(false);
  const [reviewMessage, setReviewMessage] = useState("");

  const userId = user?._id || user?.id;

  const getId = (person) => {
    if (!person) return "";
    return String(person._id || person.id || person);
  };

  const fetchExchanges = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/exchanges/my");
      const exchangeData = response.data?.exchanges || [];

      setExchanges(exchangeData);

      // Check which completed exchanges already have a review
      const completedExchanges = exchangeData.filter(
        (exchange) => exchange.status === "completed"
      );

      const reviewResults = await Promise.all(
        completedExchanges.map(async (exchange) => {
          try {
            const sent = getId(exchange.requester) === String(userId);
            const otherPerson = sent
              ? exchange.receiver
              : exchange.requester;

            const otherPersonId = getId(otherPerson);

            if (!otherPersonId) return null;

            const reviewResponse = await api.get(
              `/reviews/user/${otherPersonId}`
            );

            const reviews = reviewResponse.data?.reviews || [];

            const alreadyReviewed = reviews.some((review) => {
              const reviewExchangeId = getId(review.exchange);
              const reviewerId = getId(review.reviewer);

              return (
                reviewExchangeId === String(exchange._id) &&
                reviewerId === String(userId)
              );
            });

            return alreadyReviewed ? String(exchange._id) : null;
          } catch {
            return null;
          }
        })
      );

      setReviewedExchangeIds(reviewResults.filter(Boolean));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load exchanges. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    if (userId) {
      fetchExchanges();
    }
  }, [fetchExchanges, userId]);

  const isRequester = (exchange) =>
    getId(exchange.requester) === String(userId);

  const updateStatus = async (exchangeId, status) => {
    try {
      setUpdatingId(exchangeId);
      setError("");

      const response = await api.patch(
        `/exchanges/${exchangeId}/status`,
        { status }
      );

      const updatedExchange = response.data?.exchange;

      if (updatedExchange) {
        setExchanges((previous) =>
          previous.map((item) =>
            item._id === exchangeId ? updatedExchange : item
          )
        );
      } else {
        await fetchExchanges();
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update exchange status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  const openReviewForm = (exchangeId) => {
    setReviewingId(exchangeId);
    setRating(5);
    setComment("");
    setReviewMessage("");
  };

  const closeReviewForm = () => {
    setReviewingId(null);
    setRating(5);
    setComment("");
    setReviewMessage("");
  };

  const submitReview = async (exchangeId) => {
    try {
      setReviewSubmitting(true);
      setReviewMessage("");

      const response = await api.post("/reviews", {
        exchangeId,
        rating,
        comment: comment.trim(),
      });

      if (response.data?.success) {
        setReviewedExchangeIds((previous) => [
          ...previous,
          String(exchangeId),
        ]);

        setReviewMessage(
          response.data.message || "Review submitted successfully!"
        );

        setReviewingId(null);
        setComment("");
        setRating(5);
      }
    } catch (err) {
      setReviewMessage(
        err.response?.data?.message ||
          "Unable to submit review. Please try again."
      );

      if (err.response?.status === 409) {
        setReviewedExchangeIds((previous) => [
          ...previous,
          String(exchangeId),
        ]);
      }
    } finally {
      setReviewSubmitting(false);
    }
  };

  const filteredExchanges = exchanges.filter((exchange) => {
    const sent = isRequester(exchange);

    if (activeTab === "sent") return sent;
    if (activeTab === "received") return !sent;

    return true;
  });

  const stats = {
    total: exchanges.length,
    pending: exchanges.filter((item) => item.status === "pending").length,
    accepted: exchanges.filter((item) => item.status === "accepted").length,
    completed: exchanges.filter((item) => item.status === "completed").length,
  };

  const getStatusClass = (status) => `exchange-status ${status}`;

  const getOtherPerson = (exchange) =>
    isRequester(exchange) ? exchange.receiver : exchange.requester;

  const getInitial = (name) => name?.charAt(0)?.toUpperCase() || "U";

  if (!user) {
    return (
      <div className="exchange-page">
        <div className="exchange-empty">
          Please log in to view your exchanges.
          <Link to="/login">Login</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="exchange-page">
      <header className="exchange-header">
        <Link to="/dashboard" className="exchange-back">
          ← Dashboard
        </Link>

        <div className="exchange-heading">
          <div className="exchange-heading-icon">
            <ArrowLeftRight size={25} />
          </div>

          <div>
            <span className="exchange-eyebrow">
              SKILL EXCHANGE MANAGEMENT
            </span>
            <h1>My Exchanges</h1>
            <p>Manage your skill exchange requests and collaborations.</p>
          </div>
        </div>
      </header>

      <section className="exchange-stats">
        <div className="exchange-stat-card">
          <div className="exchange-stat-icon purple">
            <ArrowLeftRight size={21} />
          </div>
          <div>
            <span>Total Exchanges</span>
            <strong>{stats.total}</strong>
          </div>
        </div>

        <div className="exchange-stat-card">
          <div className="exchange-stat-icon orange">
            <Clock3 size={21} />
          </div>
          <div>
            <span>Pending</span>
            <strong>{stats.pending}</strong>
          </div>
        </div>

        <div className="exchange-stat-card">
          <div className="exchange-stat-icon blue">
            <CheckCircle2 size={21} />
          </div>
          <div>
            <span>Accepted</span>
            <strong>{stats.accepted}</strong>
          </div>
        </div>

        <div className="exchange-stat-card">
          <div className="exchange-stat-icon green">
            <GraduationCap size={21} />
          </div>
          <div>
            <span>Completed</span>
            <strong>{stats.completed}</strong>
          </div>
        </div>
      </section>

      <section className="exchange-content">
        <div className="exchange-toolbar">
          <div>
            <h2>Your Exchange Requests</h2>
            <p>Track and manage all your skill exchanges.</p>
          </div>

          <button
            className="exchange-refresh"
            onClick={fetchExchanges}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        <div className="exchange-tabs">
          <button
            className={activeTab === "all" ? "active" : ""}
            onClick={() => setActiveTab("all")}
          >
            All Exchanges
          </button>

          <button
            className={activeTab === "sent" ? "active" : ""}
            onClick={() => setActiveTab("sent")}
          >
            <Send size={15} />
            Sent
          </button>

          <button
            className={activeTab === "received" ? "active" : ""}
            onClick={() => setActiveTab("received")}
          >
            <Inbox size={15} />
            Received
          </button>
        </div>

        {error && (
          <div className="exchange-error">
            <AlertCircle size={18} />
            {error}
          </div>
        )}

        {reviewMessage && (
          <div className="exchange-review-message">
            <CheckCircle2 size={18} />
            {reviewMessage}
            <button onClick={() => setReviewMessage("")}>×</button>
          </div>
        )}

        {loading ? (
          <div className="exchange-loading">
            <RefreshCw className="exchange-spinner" size={28} />
            <p>Loading your exchanges...</p>
          </div>
        ) : filteredExchanges.length === 0 ? (
          <div className="exchange-empty">
            <div className="exchange-empty-icon">
              <ArrowLeftRight size={32} />
            </div>
            <h3>No exchanges found</h3>
            <p>
              {activeTab === "all"
                ? "You haven't exchanged skills yet. Explore skills and send your first request."
                : `You don't have any ${activeTab} requests yet.`}
            </p>
            <Link to="/explore-skills" className="exchange-explore-button">
              Explore Skills
            </Link>
          </div>
        ) : (
          <div className="exchange-list">
            {filteredExchanges.map((exchange) => {
              const sent = isRequester(exchange);
              const otherPerson = getOtherPerson(exchange);
              const isUpdating = updatingId === exchange._id;
              const isReviewed = reviewedExchangeIds.includes(
                String(exchange._id)
              );
              const isReviewing = reviewingId === exchange._id;

              return (
                <article className="exchange-card" key={exchange._id}>
                  <div className="exchange-card-top">
                    <div className="exchange-person">
                      {otherPerson?.avatar ? (
                        <img
                          src={
                            typeof otherPerson.avatar === "string"
                              ? otherPerson.avatar
                              : otherPerson.avatar.url
                          }
                          alt={otherPerson.name || "User"}
                        />
                      ) : (
                        <div className="exchange-avatar">
                          {getInitial(otherPerson?.name)}
                        </div>
                      )}

                      <div>
                        <h3>{otherPerson?.name || "SkillSwap User"}</h3>
                        <span>{sent ? "Request sent" : "Request received"}</span>
                      </div>
                    </div>

                    <span className={getStatusClass(exchange.status)}>
                      {exchange.status}
                    </span>
                  </div>

                  <div className="exchange-skills">
                    <div className="exchange-skill-box">
                      <span>{sent ? "YOU OFFER" : "THEY OFFER"}</span>
                      <strong>{exchange.skillOffered}</strong>
                    </div>

                    <div className="exchange-arrow">
                      <ArrowLeftRight size={19} />
                    </div>

                    <div className="exchange-skill-box">
                      <span>{sent ? "YOU WANT" : "YOU OFFER"}</span>
                      <strong>{exchange.skillRequested}</strong>
                    </div>
                  </div>

                  {exchange.message && (
                    <div className="exchange-message">
                      <span>Message</span>
                      <p>{exchange.message}</p>
                    </div>
                  )}

                  {exchange.status === "completed" && (
                    <div className="exchange-review-section">
                      {isReviewed ? (
                        <div className="exchange-reviewed">
                          <CheckCircle2 size={18} />
                          You have already reviewed this exchange.
                        </div>
                      ) : (
                        <>
                          {!isReviewing ? (
                            <button
                              className="exchange-review-button"
                              onClick={() => openReviewForm(exchange._id)}
                            >
                              <Star size={17} />
                              Write Review
                            </button>
                          ) : (
                            <div className="exchange-review-form">
                              <h3>
                                <MessageSquare size={18} />
                                Review {otherPerson?.name || "User"}
                              </h3>

                              <p>How was your skill exchange experience?</p>

                              <div className="exchange-rating-select">
                                {[1, 2, 3, 4, 5].map((star) => (
                                  <button
                                    type="button"
                                    key={star}
                                    className={
                                      star <= rating ? "selected" : ""
                                    }
                                    onClick={() => setRating(star)}
                                    aria-label={`${star} star rating`}
                                  >
                                    <Star size={27} />
                                  </button>
                                ))}
                                <span>{rating} / 5</span>
                              </div>

                              <label htmlFor={`review-${exchange._id}`}>
                                Your Feedback
                              </label>

                              <textarea
                                id={`review-${exchange._id}`}
                                value={comment}
                                onChange={(event) =>
                                  setComment(event.target.value)
                                }
                                placeholder="Share your learning experience..."
                                maxLength={500}
                                rows={4}
                              />

                              <span className="exchange-review-count">
                                {comment.length}/500 characters
                              </span>

                              <div className="exchange-review-actions">
                                <button
                                  type="button"
                                  className="exchange-review-cancel"
                                  onClick={closeReviewForm}
                                  disabled={reviewSubmitting}
                                >
                                  Cancel
                                </button>

                                <button
                                  type="button"
                                  className="exchange-review-submit"
                                  onClick={() =>
                                    submitReview(exchange._id)
                                  }
                                  disabled={reviewSubmitting}
                                >
                                  {reviewSubmitting
                                    ? "Submitting..."
                                    : "Submit Review"}
                                </button>
                              </div>
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  )}

                  <div className="exchange-card-footer">
                    <span>
                      {exchange.createdAt
                        ? new Date(exchange.createdAt).toLocaleDateString()
                        : "Date unavailable"}
                    </span>

                    <div className="exchange-actions">
                      {!sent && exchange.status === "pending" && (
                        <>
                          <button
                            className="exchange-reject"
                            disabled={isUpdating}
                            onClick={() =>
                              updateStatus(exchange._id, "rejected")
                            }
                          >
                            <XCircle size={16} />
                            Reject
                          </button>

                          <button
                            className="exchange-accept"
                            disabled={isUpdating}
                            onClick={() =>
                              updateStatus(exchange._id, "accepted")
                            }
                          >
                            <CheckCircle2 size={16} />
                            Accept
                          </button>
                        </>
                      )}

                      {exchange.status === "accepted" && (
                        <button
                          className="exchange-complete"
                          disabled={isUpdating}
                          onClick={() =>
                            updateStatus(exchange._id, "completed")
                          }
                        >
                          <CheckCircle2 size={16} />
                          Mark Completed
                        </button>
                      )}

                      {isUpdating && <span>Updating...</span>}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default MyExchanges;
