
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Sparkles,
  Search,
  UserCircle,
  BookOpen,
  ArrowLeftRight,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import api from "../lib/api";
import "./PeerMatching.css";

function PeerMatching() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const fetchMatches = async () => {
    try {
      setLoading(true);
      setError("");
      setMessage("");

      const response = await api.get("/skills/matches");

      setMatches(response.data.matches || []);
      setMessage(response.data.message || "");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to find matching peers. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  return (
    <div className="matching-page">
      <div className="matching-container">
        <Link to="/dashboard" className="matching-back">
          <ArrowLeft size={18} />
          Back to Dashboard
        </Link>

        <div className="matching-header">
          <div className="matching-heading-icon">
            <Sparkles size={28} />
          </div>

          <div>
            <span className="matching-eyebrow">
              DISCOVER YOUR LEARNING PARTNERS
            </span>
            <h1>Peer Matching</h1>
            <p>
              Find members who can teach the skills you want to learn.
            </p>
          </div>
        </div>

        <div className="matching-summary">
          <div>
            <span className="matching-summary-label">
              <Search size={17} />
              Your Skill Matches
            </span>
            <h2>{matches.length}</h2>
            <p>Members matching your learning interests</p>
          </div>

          <button
            className="matching-refresh"
            onClick={fetchMatches}
            disabled={loading}
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="matching-state">
            <LoaderCircle className="matching-spinner" size={35} />
            <h3>Finding your learning partners...</h3>
            <p>Comparing your skills with other members.</p>
          </div>
        ) : error ? (
          <div className="matching-state matching-error">
            <h3>Something went wrong</h3>
            <p>{error}</p>
            <button onClick={fetchMatches}>Try Again</button>
          </div>
        ) : matches.length === 0 ? (
          <div className="matching-state matching-empty">
            <div className="matching-empty-icon">
              <UserCircle size={42} />
            </div>
            <h3>No matching peers found yet</h3>
            <p>
              {message ||
                "Add skills to your learning interests or wait for members who offer those skills."}
            </p>
            <Link to="/my-skills" className="matching-action">
              Manage My Skills
            </Link>
          </div>
        ) : (
          <div className="matching-results">
            <div className="matching-results-heading">
              <div>
                <h2>Recommended Members</h2>
                <p>Members who can teach skills you want to learn.</p>
              </div>
              <span>{matches.length} Matches</span>
            </div>

            <div className="matching-grid">
              {matches.map((member) => (
                <article
                  className="matching-card"
                  key={member.userId}
                >
                  <div className="matching-card-top">
                    <div className="matching-member-avatar">
                      {member.avatar ? (
                        <img src={member.avatar} alt={member.name} />
                      ) : (
                        <UserCircle size={38} />
                      )}
                    </div>

                    <div className="matching-member-info">
                      <h3>{member.name}</h3>
                      <span>SkillSwap Member</span>
                    </div>

                    <div className="matching-percentage">
                      <strong>{member.matchPercentage}%</strong>
                      <small>Match</small>
                    </div>
                  </div>

                  <p className="matching-bio">
                    {member.bio ||
                      "This member is ready to share knowledge."}
                  </p>

                  <div className="matching-skills">
                    <h4>
                      <BookOpen size={16} />
                      Skills They Can Teach ({member.skillsOffered?.length || 0})
                    </h4>

                    <div className="matching-tags">
                      {(member.skillsOffered || []).map((skill, index) => (
                        <span
                          className={
                            member.matchingSkills.some(
                              (matched) =>
                                matched.toLowerCase() === skill.toLowerCase()
                            )
                              ? "matching-tag matching-tag-highlight"
                              : "matching-tag"
                          }
                          key={`${skill}-${index}`}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="matching-skills">
                    <h4>
                      <Sparkles size={16} />
                      Matching Skills
                    </h4>

                    <div className="matching-tags">
                      {member.matchingSkills.map((skill) => (
                        <span
                          className="matching-tag matching-tag-highlight"
                          key={skill}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <Link
                    to="/explore-skills"
                    className="matching-connect"
                  >
                    <ArrowLeftRight size={17} />
                    Explore & Request Exchange
                  </Link>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default PeerMatching;
