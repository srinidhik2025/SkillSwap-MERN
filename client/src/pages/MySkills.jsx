
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  GraduationCap,
  Plus,
  Pencil,
  Trash2,
  X,
  Check,
  LoaderCircle,
  Sparkles,
} from "lucide-react";
import api from "../lib/api";
import "./MySkills.css";

function MySkills() {
  const [activeTab, setActiveTab] = useState("offered");
  const [offeredSkills, setOfferedSkills] = useState([]);
  const [wantedSkills, setWantedSkills] = useState([]);
  const [skillInput, setSkillInput] = useState("");
  const [editingIndex, setEditingIndex] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const currentSkills =
    activeTab === "offered" ? offeredSkills : wantedSkills;

  const loadSkills = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/skills/mine");

      setOfferedSkills(response.data.skillsOffered || []);
      setWantedSkills(response.data.skillsWanted || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load your skills. Please log in again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSkills();
  }, []);

  const showMessage = (text) => {
    setMessage(text);
    setError("");
  };

  const clearForm = () => {
    setSkillInput("");
    setEditingIndex(null);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const cleanedSkill = skillInput.trim();

    if (cleanedSkill.length < 2 || cleanedSkill.length > 80) {
      setError("Skill must contain between 2 and 80 characters.");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setMessage("");

      const category = activeTab === "offered" ? "offered" : "wanted";

      let response;

      if (editingIndex !== null) {
        response = await api.patch(
          `/skills/${category}/${editingIndex}`,
          { skill: cleanedSkill }
        );
      } else {
        response = await api.post(
          `/skills/${category}`,
          { skill: cleanedSkill }
        );
      }

      if (activeTab === "offered") {
        setOfferedSkills(response.data.skills);
      } else {
        setWantedSkills(response.data.skills);
      }

      showMessage(
        editingIndex !== null
          ? "Skill updated successfully!"
          : "Skill added successfully!"
      );

      clearForm();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save skill. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (index) => {
    setSkillInput(currentSkills[index]);
    setEditingIndex(index);
    setError("");
    setMessage("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (index) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${currentSkills[index]}"?`
    );

    if (!confirmed) return;

    try {
      setError("");
      setMessage("");

      const category = activeTab === "offered" ? "offered" : "wanted";

      const response = await api.delete(
        `/skills/${category}/${index}`
      );

      if (activeTab === "offered") {
        setOfferedSkills(response.data.skills);
      } else {
        setWantedSkills(response.data.skills);
      }

      if (editingIndex === index) {
        clearForm();
      }

      showMessage("Skill deleted successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete skill. Please try again."
      );
    }
  };

  return (
    <div className="my-skills-page">
      <header className="skills-header">
        <Link to="/dashboard" className="skills-back-link">
          <ArrowLeft size={18} />
          Dashboard
        </Link>

        <Link to="/" className="skills-brand">
          <span className="skills-brand-icon">
            <GraduationCap size={23} />
          </span>
          Skill<span>Swap</span>
        </Link>
      </header>

      <main className="skills-container">
        <section className="skills-heading">
          <div>
            <span className="skills-eyebrow">
              <Sparkles size={15} />
              PERSONAL SKILL MANAGEMENT
            </span>

            <h1>My Skills</h1>

            <p>
              Share what you know and discover what you want to learn.
            </p>
          </div>

          <div className="skills-heading-icon">
            <BookOpen size={38} />
          </div>
        </section>

        <section className="skills-stats">
          <div className="skills-stat-card">
            <span className="skills-stat-icon offered-icon">
              <GraduationCap size={23} />
            </span>
            <div>
              <h3>{offeredSkills.length}</h3>
              <p>Skills I Can Teach</p>
            </div>
          </div>

          <div className="skills-stat-card">
            <span className="skills-stat-icon wanted-icon">
              <BookOpen size={23} />
            </span>
            <div>
              <h3>{wantedSkills.length}</h3>
              <p>Skills I Want to Learn</p>
            </div>
          </div>
        </section>

        <section className="skills-workspace">
          <div className="skills-tabs">
            <button
              className={activeTab === "offered" ? "active" : ""}
              onClick={() => {
                setActiveTab("offered");
                clearForm();
                setError("");
                setMessage("");
              }}
            >
              <GraduationCap size={18} />
              Skills I Can Teach
            </button>

            <button
              className={activeTab === "wanted" ? "active" : ""}
              onClick={() => {
                setActiveTab("wanted");
                clearForm();
                setError("");
                setMessage("");
              }}
            >
              <BookOpen size={18} />
              Skills I Want to Learn
            </button>
          </div>

          <div className="skills-content">
            <div className="skills-section-title">
              <div>
                <h2>
                  {activeTab === "offered"
                    ? "Your Offered Skills"
                    : "Your Learning Goals"}
                </h2>

                <p>
                  {activeTab === "offered"
                    ? "Add the skills you are comfortable teaching others."
                    : "Add the skills you would like to learn from others."}
                </p>
              </div>

              <span className="skills-count">
                {currentSkills.length} skills
              </span>
            </div>

            {error && (
              <div className="skills-alert error-alert">{error}</div>
            )}

            {message && (
              <div className="skills-alert success-alert">
                {message}
              </div>
            )}

            <form className="skills-add-form" onSubmit={handleSubmit}>
              <div className="skills-input-wrap">
                <input
                  type="text"
                  placeholder={
                    activeTab === "offered"
                      ? "Example: Python, Web Development, UI Design"
                      : "Example: Java, Photography, Data Science"
                  }
                  value={skillInput}
                  onChange={(event) => setSkillInput(event.target.value)}
                  minLength={2}
                  maxLength={80}
                  required
                />
              </div>

              <button type="submit" disabled={saving}>
                {saving ? (
                  <LoaderCircle size={18} className="skills-spinner" />
                ) : editingIndex !== null ? (
                  <Check size={18} />
                ) : (
                  <Plus size={18} />
                )}

                {saving
                  ? "Saving..."
                  : editingIndex !== null
                    ? "Update Skill"
                    : "Add Skill"}
              </button>

              {editingIndex !== null && (
                <button
                  type="button"
                  className="skills-cancel-btn"
                  onClick={clearForm}
                >
                  <X size={17} />
                  Cancel
                </button>
              )}
            </form>

            <div className="skills-list-heading">
              <h3>Your Skills List</h3>
              <span>{currentSkills.length} added</span>
            </div>

            {loading ? (
              <div className="skills-loading">
                <LoaderCircle size={28} className="skills-spinner" />
                <p>Loading your skills...</p>
              </div>
            ) : currentSkills.length === 0 ? (
              <div className="skills-empty">
                <div className="skills-empty-icon">
                  <BookOpen size={34} />
                </div>

                <h3>No skills added yet</h3>

                <p>
                  {activeTab === "offered"
                    ? "Start by adding a skill you can teach to the community."
                    : "Add a skill you would love to learn from someone."}
                </p>
              </div>
            ) : (
              <div className="skills-list">
                {currentSkills.map((skill, index) => (
                  <div className="skill-item" key={`${skill}-${index}`}>
                    <div className="skill-item-info">
                      <span className="skill-item-number">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="skill-item-name">{skill}</span>
                    </div>

                    <div className="skill-item-actions">
                      <button
                        type="button"
                        className="skill-edit-btn"
                        onClick={() => handleEdit(index)}
                        aria-label={`Edit ${skill}`}
                        title="Edit skill"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        className="skill-delete-btn"
                        onClick={() => handleDelete(index)}
                        aria-label={`Delete ${skill}`}
                        title="Delete skill"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="skills-footer">
        SkillSwap — Learn. Share. Grow.
      </footer>
    </div>
  );
}

export default MySkills;
