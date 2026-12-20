
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Star,
  UserCircle,
  ArrowLeft,
  RefreshCw,
  Pencil,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../lib/api";
import "./Profile.css";

function Profile() {
  const { user } = useAuth();

  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const userId = user?._id || user?.id;

  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError("");

      const profileResponse = await api.get("/profile");
      setProfile(profileResponse.data.user);

      const reviewsResponse = await api.get(
        `/reviews/user/${userId}`
      );

      setReviews(reviewsResponse.data?.reviews || []);
      setAverageRating(reviewsResponse.data?.averageRating || 0);
      setTotalReviews(reviewsResponse.data?.count || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load profile."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchProfile();
    }
  }, [userId]);

  return (
    <div className="profile-page">
      <header className="profile-header">
        <Link to="/dashboard" className="profile-back">
          <ArrowLeft size={17} />
          Dashboard
        </Link>

        <h1>My Profile</h1>
        <p>View your profile and learning experience reviews.</p>
      </header>

      {loading ? (
        <p className="profile-empty">Loading profile...</p>
      ) : (
        <>
          <section className="profile-user-card">
            <div className="profile-avatar">
              {profile?.avatar ? (
                <img
                  src={profile.avatar}
                  alt="Profile"
                  className="profile-avatar-image"
                />
              ) : (
                <UserCircle size={55} />
              )}
            </div>

            <div className="profile-user-details">
              <h2>
                {profile?.name || user?.name || "SkillSwap User"}
              </h2>
              <p>{profile?.email || user?.email || ""}</p>
              {profile?.bio && <p>{profile.bio}</p>}
              <span>SkillSwap Member</span>
            </div>

            <Link
              to="/edit-profile"
              className="profile-edit-button"
            >
              <Pencil size={17} />
              Edit Profile
            </Link>
          </section>

          <section className="profile-rating-card">
            <div>
              <span>Average Rating</span>
              <h2>{averageRating.toFixed(1)} / 5</h2>

              <div className="profile-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    size={22}
                    fill={
                      star <= Math.round(averageRating)
                        ? "#f5ad32"
                        : "none"
                    }
                    color="#f5ad32"
                  />
                ))}
              </div>
            </div>

            <div className="profile-review-total">
              <strong>{totalReviews}</strong>
              <span>Total Reviews</span>
            </div>
          </section>

          <section className="profile-reviews-section">
            <div className="profile-reviews-heading">
              <div>
                <h2>Reviews & Ratings</h2>
                <p>
                  Feedback from your skill exchange partners.
                </p>
              </div>

              <button
                onClick={fetchProfile}
                disabled={loading}
              >
                <RefreshCw size={16} />
                Refresh
              </button>
            </div>

            {error && (
              <p className="profile-error">{error}</p>
            )}

            {reviews.length === 0 ? (
              <p className="profile-empty">
                No reviews yet. Complete a skill exchange to
                receive reviews!
              </p>
            ) : (
              <div className="profile-review-list">
                {reviews.map((review) => (
                  <article
                    className="profile-review-item"
                    key={review._id}
                  >
                    <div className="profile-review-top">
                      <div>
                        <h3>
                          {review.reviewer?.name ||
                            "SkillSwap Member"}
                        </h3>

                        <span>
                          {review.createdAt
                            ? new Date(
                                review.createdAt
                              ).toLocaleDateString()
                            : ""}
                        </span>
                      </div>

                      <div className="profile-review-stars">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            size={17}
                            fill={
                              star <= review.rating
                                ? "#f5ad32"
                                : "none"
                            }
                            color="#f5ad32"
                          />
                        ))}
                      </div>
                    </div>

                    <p>
                      {review.comment ||
                        "No written feedback."}
                    </p>

                    {review.exchange && (
                      <span className="profile-review-exchange">
                        Skill Exchange:{" "}
                        {review.exchange.skillOffered || "Skill"}
                      </span>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}

export default Profile;
