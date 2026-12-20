
import { useCallback, useEffect, useState } from "react";
import {
  CalendarDays,
  Clock,
  Plus,
  RefreshCw,
  Video,
  Check,
  XCircle,
  CheckCircle,
  BookOpen,
} from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../lib/api";
import "./Sessions.css";

function Sessions() {
  const { user, loading: authLoading } = useAuth();

  const [sessions, setSessions] = useState([]);
  const [exchanges, setExchanges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [actionLoading, setActionLoading] = useState("");

  const [form, setForm] = useState({
    exchangeId: "",
    title: "",
    description: "",
    scheduledDate: "",
    duration: "60",
    meetingLink: "",
  });

  const currentUserId = user?._id || user?.id;

  const getId = (person) => {
    if (!person) return "";
    return String(person._id || person.id || person);
  };

  const isOrganizer = (session) =>
    getId(session.organizer) === String(currentUserId);

  const isParticipant = (session) =>
    getId(session.participant) === String(currentUserId);

  const getPartner = (session) =>
    isOrganizer(session) ? session.participant : session.organizer;

  const fetchData = useCallback(async () => {
    try {
      setError("");

      const [sessionResponse, exchangeResponse] = await Promise.all([
        api.get("/sessions/my"),
        api.get("/exchanges/my"),
      ]);

      const sessionData = sessionResponse.data?.sessions || [];
      const exchangeData = exchangeResponse.data?.exchanges || [];

      const acceptedExchanges = exchangeData.filter(
        (exchange) => exchange.status === "accepted"
      );

      setSessions(sessionData);
      setExchanges(acceptedExchanges);

      setForm((previous) => ({
        ...previous,
        exchangeId:
          acceptedExchanges.some(
            (exchange) => exchange._id === previous.exchangeId
          )
            ? previous.exchangeId
            : acceptedExchanges[0]?._id || "",
      }));
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load session information."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && user) {
      fetchData();
    } else if (!authLoading && !user) {
      setLoading(false);
    }
  }, [authLoading, user, fetchData]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleCreateSession = async (e) => {
    e.preventDefault();

    if (!form.scheduledDate) {
      setError("Please select a session date and time.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const scheduledDate = new Date(form.scheduledDate);

      if (Number.isNaN(scheduledDate.getTime())) {
        setError("Please select a valid date and time.");
        return;
      }

      await api.post("/sessions", {
        exchangeId: form.exchangeId,
        title: form.title.trim(),
        description: form.description.trim(),
        scheduledDate: scheduledDate.toISOString(),
        duration: Number(form.duration),
        meetingLink: form.meetingLink.trim(),
      });

      setSuccess("Session invitation sent successfully!");

      setForm((previous) => ({
        ...previous,
        title: "",
        description: "",
        scheduledDate: "",
        duration: "60",
        meetingLink: "",
      }));

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to schedule session."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const updateSessionStatus = async (sessionId, status) => {
    try {
      setActionLoading(`${sessionId}-${status}`);
      setError("");
      setSuccess("");

      await api.patch(`/sessions/${sessionId}/status`, {
        status,
      });

      setSuccess(`Session ${status} successfully.`);

      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Unable to ${status} session.`
      );
    } finally {
      setActionLoading("");
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not scheduled";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (authLoading || loading) {
    return (
      <div className="sessions-page">
        <div className="sessions-loading">
          <RefreshCw size={28} />
          <p>Loading sessions...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="sessions-page">
        <div className="session-no-exchange">
          <h3>Please log in to view your sessions.</h3>
          <a href="/login">Go to Login</a>
        </div>
      </div>
    );
  }

  return (
    <div className="sessions-page">
      <header className="sessions-header">
        <div>
          <span className="sessions-eyebrow">
            LEARNING TOGETHER
          </span>

          <h1>Session Scheduling</h1>

          <p>
            Plan and manage your skill exchange learning sessions.
          </p>
        </div>

        <button
          className="sessions-refresh-button"
          onClick={fetchData}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </header>

      {error && (
        <div className="sessions-alert sessions-alert-error">
          {error}
        </div>
      )}

      {success && (
        <div className="sessions-alert sessions-alert-success">
          {success}
        </div>
      )}

      <section className="session-stats">
        <div className="session-stat-card">
          <CalendarDays size={23} />
          <span>Total Sessions</span>
          <strong>{sessions.length}</strong>
        </div>

        <div className="session-stat-card">
          <Clock size={23} />
          <span>Pending</span>
          <strong>
            {sessions.filter((s) => s.status === "pending").length}
          </strong>
        </div>

        <div className="session-stat-card">
          <CheckCircle size={23} />
          <span>Accepted</span>
          <strong>
            {sessions.filter((s) => s.status === "accepted").length}
          </strong>
        </div>

        <div className="session-stat-card">
          <BookOpen size={23} />
          <span>Completed</span>
          <strong>
            {sessions.filter((s) => s.status === "completed").length}
          </strong>
        </div>
      </section>

      <section className="session-create-section">
        <div className="session-section-heading">
          <div>
            <span>CREATE A LEARNING SESSION</span>
            <h2>Schedule New Session</h2>
            <p>
              Send a session invitation to someone from your accepted exchanges.
            </p>
          </div>

          <div className="session-heading-icon">
            <Plus size={25} />
          </div>
        </div>

        {exchanges.length === 0 ? (
          <div className="session-no-exchange">
            <BookOpen size={35} />
            <h3>No accepted exchanges available</h3>
            <p>
              You need an accepted skill exchange before scheduling a session.
            </p>
          </div>
        ) : (
          <form
            className="session-form"
            onSubmit={handleCreateSession}
          >
            <div className="session-form-group session-full-width">
              <label htmlFor="exchangeId">
                Select Accepted Exchange
              </label>

              <select
                id="exchangeId"
                name="exchangeId"
                value={form.exchangeId}
                onChange={handleChange}
                required
              >
                {exchanges.map((exchange) => (
                  <option key={exchange._id} value={exchange._id}>
                    {exchange.skillOffered} ↔ {exchange.skillRequested}
                  </option>
                ))}
              </select>
            </div>

            <div className="session-form-group session-full-width">
              <label htmlFor="title">Session Title</label>

              <input
                id="title"
                name="title"
                type="text"
                placeholder="Example: Java Learning Session"
                value={form.title}
                onChange={handleChange}
                maxLength={100}
                required
              />
            </div>

            <div className="session-form-group">
              <label htmlFor="scheduledDate">
                Date and Time
              </label>

              <input
                id="scheduledDate"
                name="scheduledDate"
                type="datetime-local"
                value={form.scheduledDate}
                onChange={handleChange}
                min={
                  new Date(
                    Date.now() - new Date().getTimezoneOffset() * 60000
                  )
                    .toISOString()
                    .slice(0, 16)
                }
                required
              />
            </div>

            <div className="session-form-group">
              <label htmlFor="duration">
                Session Duration
              </label>

              <select
                id="duration"
                name="duration"
                value={form.duration}
                onChange={handleChange}
              >
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">1 hour</option>
                <option value="90">1 hour 30 minutes</option>
                <option value="120">2 hours</option>
                <option value="180">3 hours</option>
                <option value="240">4 hours</option>
              </select>
            </div>

            <div className="session-form-group session-full-width">
              <label htmlFor="description">
                Session Description
              </label>

              <textarea
                id="description"
                name="description"
                placeholder="What will you learn in this session?"
                value={form.description}
                onChange={handleChange}
                rows={4}
                maxLength={500}
              />
            </div>

            <div className="session-form-group session-full-width">
              <label htmlFor="meetingLink">
                Meeting Link (Optional)
              </label>

              <input
                id="meetingLink"
                name="meetingLink"
                type="url"
                placeholder="https://example.com/meeting"
                value={form.meetingLink}
                onChange={handleChange}
              />
            </div>

            <button
              className="session-submit-button"
              type="submit"
              disabled={submitting || !form.exchangeId}
            >
              <CalendarDays size={18} />
              {submitting
                ? "Sending Invitation..."
                : "Schedule Session"}
            </button>
          </form>
        )}
      </section>

      <section className="session-list-section">
        <div className="session-section-heading">
          <div>
            <span>YOUR LEARNING ACTIVITIES</span>
            <h2>My Sessions</h2>
            <p>Track your session invitations and progress.</p>
          </div>
        </div>

        {sessions.length === 0 ? (
          <div className="session-no-exchange">
            <CalendarDays size={40} />
            <h3>No sessions scheduled yet</h3>
            <p>Your scheduled learning sessions will appear here.</p>
          </div>
        ) : (
          <div className="session-card-grid">
            {sessions.map((session) => {
              const partner = getPartner(session);

              const canAccept =
                isParticipant(session) &&
                session.status === "pending";

              const canComplete =
                session.status === "accepted" &&
                (isOrganizer(session) || isParticipant(session));

              const canCancel =
                (isOrganizer(session) || isParticipant(session)) &&
                ["pending", "accepted"].includes(session.status);

              return (
                <article
                  className="session-card"
                  key={session._id}
                >
                  <div className="session-card-top">
                    <div className="session-card-icon">
                      <CalendarDays size={22} />
                    </div>

                    <span className={`session-status status-${session.status}`}>
                      {session.status}
                    </span>
                  </div>

                  <h3>{session.title}</h3>

                  {partner?.name && (
                    <p className="session-partner">
                      With {partner.name}
                    </p>
                  )}

                  <div className="session-card-detail">
                    <CalendarDays size={16} />
                    <span>{formatDate(session.scheduledDate)}</span>
                  </div>

                  <div className="session-card-detail">
                    <Clock size={16} />
                    <span>{session.duration} minutes</span>
                  </div>

                  {session.description && (
                    <p className="session-description">
                      {session.description}
                    </p>
                  )}

                  {session.meetingLink && (
                    <a
                      className="session-meeting-link"
                      href={session.meetingLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Video size={16} />
                      Open Meeting
                    </a>
                  )}

                  <div className="session-card-actions">
                    {canAccept && (
                      <>
                        <button
                          className="session-accept-button"
                          disabled={Boolean(actionLoading)}
                          onClick={() =>
                            updateSessionStatus(session._id, "accepted")
                          }
                        >
                          <Check size={16} />
                          {actionLoading === `${session._id}-accepted`
                            ? "Accepting..."
                            : "Accept"}
                        </button>

                        <button
                          className="session-reject-button"
                          disabled={Boolean(actionLoading)}
                          onClick={() =>
                            updateSessionStatus(session._id, "rejected")
                          }
                        >
                          <XCircle size={16} />
                          {actionLoading === `${session._id}-rejected`
                            ? "Rejecting..."
                            : "Reject"}
                        </button>
                      </>
                    )}

                    {canComplete && (
                      <button
                        className="session-complete-button"
                        disabled={Boolean(actionLoading)}
                        onClick={() =>
                          updateSessionStatus(session._id, "completed")
                        }
                      >
                        <CheckCircle size={16} />
                        {actionLoading === `${session._id}-completed`
                          ? "Updating..."
                          : "Mark Completed"}
                      </button>
                    )}

                    {canCancel && (
                      <button
                        className="session-cancel-button"
                        disabled={Boolean(actionLoading)}
                        onClick={() =>
                          updateSessionStatus(session._id, "cancelled")
                        }
                      >
                        Cancel Session
                      </button>
                    )}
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

export default Sessions;
