
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  BookOpen,
  GraduationCap,
  UserCircle,
  ArrowLeft,
  RefreshCw,
  ArrowLeftRight,
  X,
  Send,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import api from "../lib/api";
import "./ExploreSkills.css";

function ExploreSkills() {
  const { user } = useAuth();

  const [skills, setSkills] = useState([]);
  const [keyword, setKeyword] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [selectedMember, setSelectedMember] = useState(null);
  const [offeredSkill, setOfferedSkill] = useState("");
  const [message, setMessage] = useState("");
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestError, setRequestError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const currentUserId = String(user?._id || user?.id || "");

  const myOfferedSkills = Array.isArray(user?.skillsOffered)
    ? user.skillsOffered
        .map((skill) =>
          typeof skill === "string" ? skill : skill?.name || skill?.skill || ""
        )
        .filter(Boolean)
    : [];

  const fetchSkills = async (searchTerm = "") => {
    try {
      setLoading(true);
      setError("");

      const response = searchTerm.trim()
        ? await api.get("/skills/search", {
            params: { keyword: searchTerm.trim() },
          })
        : await api.get("/skills");

      setSkills(response.data?.skills || []);
    } catch (err) {
      console.error("Explore skills error:", err);
      setError(
        err.response?.data?.message ||
          "Unable to load skills. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSkills();
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    fetchSkills(keyword);
  };

  const handleClear = () => {
    setKeyword("");
    fetchSkills("");
  };

  const getInitial = (name) =>
    name?.charAt(0)?.toUpperCase() || "U";

  const getAvatar = (avatar) => {
    if (typeof avatar === "string") return avatar;
    return avatar?.url || "";
  };

  const getMemberId = (item) => {
    const id =
      item.userId?._id ||
      item.userId?.id ||
      item.userId ||
      item.user?._id ||
      item.user?.id ||
      item.memberId ||
      "";

    return String(id);
  };

  const openRequestForm = (item) => {
    setSelectedMember(item);
    setOfferedSkill(myOfferedSkills[0] || "");
    setMessage("");
    setRequestError("");
    setSuccessMessage("");
  };

  const closeRequestForm = () => {
    if (requestLoading) return;

    setSelectedMember(null);
    setRequestError("");
  };

  const handleSendRequest = async (event) => {
    event.preventDefault();

    if (!selectedMember) return;

    const receiverId = getMemberId(selectedMember);

    if (!receiverId) {
      setRequestError(
        "Member information is missing. Please refresh the page and try again."
      );
      return;
    }

    if (!offeredSkill) {
      setRequestError("Please select a skill you can teach.");
      return;
    }

    if (!currentUserId) {
      setRequestError("Please log in again to send an exchange request.");
      return;
    }

    if (receiverId === currentUserId) {
      setRequestError("You cannot send an exchange request to yourself.");
      return;
    }

    try {
      setRequestLoading(true);
      setRequestError("");

      const response = await api.post("/exchanges", {
        receiver: receiverId,
        skillOffered: offeredSkill,
        skillRequested: selectedMember.skill,
        message: message.trim(),
      });

      setSuccessMessage(
        response.data?.message || "Exchange request sent successfully!"
      );

      setSelectedMember(null);
      setMessage("");
      setOfferedSkill("");
    } catch (err) {
      console.error("Exchange request error:", err);

      setRequestError(
        err.response?.data?.message ||
          "Unable to send your request. Please try again."
      );
    } finally {
      setRequestLoading(false);
    }
  };

  return (
    <div className="explore-page">
      <header className="explore-header">
        <Link to="/dashboard" className="explore-back">
          <ArrowLeft size={18} />
          Dashboard
        </Link>

        <Link to="/my-skills" className="explore-my-skills">
          <BookOpen size={17} />
          My Skills
        </Link>
      </header>

      <main className="explore-container">
        <section className="explore-hero">
          <div className="explore-hero-icon">
            <GraduationCap size={34} />
          </div>

          <span className="explore-eyebrow">
            DISCOVER YOUR COMMUNITY
          </span>

          <h1>Explore Skills</h1>

          <p>
            Discover what others can teach and find new
            opportunities to learn together.
          </p>

          <form className="explore-search" onSubmit={handleSearch}>
            <Search size={21} />

            <input
              type="text"
              placeholder="Search Python, Java, Web Development..."
              value={keyword}
              onChange={(event) => setKeyword(event.target.value)}
            />

            <button type="submit">Search</button>
          </form>

          {keyword && (
            <button
              type="button"
              className="explore-clear"
              onClick={handleClear}
            >
              Clear search
            </button>
          )}
        </section>

        {successMessage && (
          <div className="explore-success-message">
            {successMessage}
            <Link to="/my-exchanges">View My Exchanges</Link>
            <button
              type="button"
              onClick={() => setSuccessMessage("")}
              aria-label="Dismiss message"
            >
              <X size={17} />
            </button>
          </div>
        )}

        <section className="explore-results">
          <div className="explore-results-heading">
            <div>
              <span>SKILLS DIRECTORY</span>
              <h2>Skills Offered by Members</h2>
              <p>Learn from people in the SkillSwap community.</p>
            </div>

            <div className="explore-count">
              <BookOpen size={18} />
              {skills.length} {skills.length === 1 ? "Skill" : "Skills"}
            </div>
          </div>

          {loading ? (
            <div className="explore-message">
              <RefreshCw className="explore-loader" size={28} />
              <p>Discovering skills...</p>
            </div>
          ) : error ? (
            <div className="explore-message explore-error">
              <p>{error}</p>
              <button onClick={() => fetchSkills(keyword)}>
                Try Again
              </button>
            </div>
          ) : skills.length === 0 ? (
            <div className="explore-message">
              <BookOpen size={42} />
              <h3>No skills found</h3>
              <p>
                {keyword
                  ? "Try searching with another skill name."
                  : "No members have added offered skills yet."}
              </p>
              {keyword && (
                <button onClick={handleClear}>
                  View All Skills
                </button>
              )}
            </div>
          ) : (
            <div className="explore-grid">
              {skills.map((item, index) => {
                const name = item.name || "SkillSwap Member";
                const avatar = getAvatar(item.avatar);
                const memberId = getMemberId(item);
                const isOwnSkill =
                  currentUserId && memberId === currentUserId;

                return (
                  <article
                    className="explore-skill-card"
                    key={`${memberId || name}-${item.skill}-${index}`}
                  >
                    <div className="explore-card-top">
                      <div className="explore-member">
                        {avatar ? (
                          <img
                            src={avatar}
                            alt={name}
                            className="explore-avatar"
                          />
                        ) : (
                          <div className="explore-avatar explore-avatar-fallback">
                            {getInitial(name)}
                          </div>
                        )}

                        <div className="explore-member-info">
                          <strong>{name}</strong>
                          <span>SkillSwap Member</span>
                        </div>
                      </div>

                      <span className="explore-skill-icon">
                        <GraduationCap size={21} />
                      </span>
                    </div>

                    <div className="explore-skill-details">
                      <span>CAN TEACH</span>
                      <h3>{item.skill}</h3>
                    </div>

                    <p className="explore-member-bio">
                      {item.bio ||
                        "This member is ready to share their knowledge with the community."}
                    </p>

                    <div className="explore-card-footer">
                      <span>
                        <UserCircle size={16} />
                        Community Member
                      </span>
                    </div>

                    {isOwnSkill ? (
                      <div className="explore-own-label">
                        Your skill
                      </div>
                    ) : (
                      <button
                        type="button"
                        className="explore-request-button"
                        onClick={() => openRequestForm(item)}
                        disabled={!memberId || myOfferedSkills.length === 0}
                        title={
                          myOfferedSkills.length === 0
                            ? "Add a skill under Skills I Can Teach first"
                            : "Request a skill exchange"
                        }
                      >
                        <ArrowLeftRight size={17} />
                        Request Exchange
                      </button>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <footer className="explore-footer">
          SkillSwap • Learn • Share • Grow
        </footer>
      </main>

      {selectedMember && (
        <div
          className="exchange-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeRequestForm();
            }
          }}
        >
          <section
            className="exchange-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="exchange-modal-title"
          >
            <div className="exchange-modal-header">
              <div>
                <span>NEW EXCHANGE REQUEST</span>
                <h2 id="exchange-modal-title">Request an Exchange</h2>
              </div>

              <button
                type="button"
                className="exchange-modal-close"
                onClick={closeRequestForm}
                disabled={requestLoading}
                aria-label="Close"
              >
                <X size={21} />
              </button>
            </div>

            <p className="exchange-modal-description">
              Send a skill exchange request to{" "}
              <strong>{selectedMember.name || "this member"}</strong>.
            </p>

            <form onSubmit={handleSendRequest}>
              <label htmlFor="exchange-offered-skill">
                Skill you can teach
              </label>

              <select
                id="exchange-offered-skill"
                value={offeredSkill}
                onChange={(event) => setOfferedSkill(event.target.value)}
                required
              >
                <option value="">Select your skill</option>
                {myOfferedSkills.map((skill, index) => (
                  <option key={`${skill}-${index}`} value={skill}>
                    {skill}
                  </option>
                ))}
              </select>

              <label htmlFor="exchange-requested-skill">
                Skill you want to learn
              </label>

              <input
                id="exchange-requested-skill"
                type="text"
                value={selectedMember.skill || ""}
                readOnly
              />

              <label htmlFor="exchange-message">
                Message (optional)
              </label>

              <textarea
                id="exchange-message"
                rows="4"
                maxLength="500"
                placeholder="Introduce yourself and explain what you would like to learn..."
                value={message}
                onChange={(event) => setMessage(event.target.value)}
              />

              {requestError && (
                <p className="exchange-form-error">{requestError}</p>
              )}

              <div className="exchange-modal-actions">
                <button
                  type="button"
                  className="exchange-cancel-button"
                  onClick={closeRequestForm}
                  disabled={requestLoading}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="exchange-submit-button"
                  disabled={requestLoading || !offeredSkill}
                >
                  {requestLoading ? (
                    <>
                      <RefreshCw size={16} className="explore-loader" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Send Request
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default ExploreSkills;
