
import { useCallback, useEffect, useState } from "react";
import {
  Bell,
  Check,
  CheckCheck,
  Trash2,
  RefreshCw,
  ArrowLeftRight,
  Star,
  Clock,
  Inbox,
  CheckCircle,
  XCircle,
  CalendarDays,
} from "lucide-react";

import api from "../lib/api";
import { getNotificationSocket } from "../notificationSocket";
import "./Notifications.css";

const notificationDetails = {
  exchange_request: {
    title: "New Exchange Request",
    icon: ArrowLeftRight,
    color: "purple",
  },
  exchange_accepted: {
    title: "Exchange Accepted",
    icon: CheckCircle,
    color: "green",
  },
  exchange_rejected: {
    title: "Exchange Rejected",
    icon: XCircle,
    color: "red",
  },
  exchange_completed: {
    title: "Exchange Completed",
    icon: CheckCheck,
    color: "blue",
  },
  new_review: {
    title: "New Review",
    icon: Star,
    color: "orange",
  },
  session_invitation: {
    title: "New Session Invitation",
    icon: CalendarDays,
    color: "purple",
  },
  session_update: {
    title: "Session Update",
    icon: CalendarDays,
    color: "green",
  },
};

function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const fetchNotifications = useCallback(async () => {
    try {
      setError("");

      const response = await api.get("/notifications");

      setNotifications(response.data.notifications || []);
      setUnreadCount(response.data.unreadCount || 0);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load notifications."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();

    const socket = getNotificationSocket();

    if (!socket) return;

    const handleNewNotification = () => {
      fetchNotifications();
    };

    socket.on("new_notification", handleNewNotification);

    return () => {
      socket.off("new_notification", handleNewNotification);
    };
  }, [fetchNotifications]);

  const markAsRead = async (id) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      await fetchNotifications();
    } catch (err) {
      setError("Unable to mark notification as read.");
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.patch("/notifications/read-all");
      await fetchNotifications();
    } catch (err) {
      setError("Unable to update notifications.");
    }
  };

  const deleteNotification = async (id) => {
    try {
      await api.delete(`/notifications/${id}`);
      await fetchNotifications();
    } catch (err) {
      setError("Unable to delete notification.");
    }
  };

  const handleExchangeAction = async (exchangeId, status) => {
    try {
      setActionLoading(`${exchangeId}-${status}`);
      setError("");

      await api.patch(`/exchanges/${exchangeId}/status`, {
        status,
      });

      await fetchNotifications();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          `Unable to ${status} exchange request.`
      );
    } finally {
      setActionLoading("");
    }
  };

  const handleSessionAction = async (sessionId, status) => {
    try {
      setActionLoading(`${sessionId}-${status}`);
      setError("");

      await api.patch(`/sessions/${sessionId}/status`, {
        status,
      });

      await fetchNotifications();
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
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="notifications-page">
      <header className="notifications-header">
        <div>
          <span className="notifications-eyebrow">
            STAY UPDATED
          </span>

          <h1>Notifications</h1>

          <p>
            Keep track of your exchange activities and session updates.
          </p>
        </div>

        <button
          className="notification-refresh"
          onClick={fetchNotifications}
          disabled={loading}
        >
          <RefreshCw size={17} />
          Refresh
        </button>
      </header>

      <section className="notification-summary">
        <div className="notification-summary-icon">
          <Bell size={25} />
        </div>

        <div>
          <span>Unread Notifications</span>
          <strong>{unreadCount}</strong>

          <small>
            {unreadCount === 1
              ? "You have one new update"
              : `You have ${unreadCount} unread updates`}
          </small>
        </div>
      </section>

      <section className="notifications-panel">
        <div className="notifications-panel-header">
          <div>
            <h2>Your Updates</h2>

            <p>
              {notifications.length} notification
              {notifications.length !== 1 ? "s" : ""}
            </p>
          </div>

          <button
            className="mark-all-button"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
          >
            <CheckCheck size={17} />
            Mark all as read
          </button>
        </div>

        {error && (
          <div className="notification-error">
            {error}
          </div>
        )}

        {loading ? (
          <div className="notification-empty">
            <RefreshCw size={28} />
            <p>Loading notifications...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="notification-empty">
            <Inbox size={45} />
            <h3>No notifications yet</h3>
            <p>
              Your exchange requests and session updates will appear here.
            </p>
          </div>
        ) : (
          <div className="notification-list">
            {notifications.map((notification) => {
              const details =
                notificationDetails[notification.type] ||
                notificationDetails.exchange_request;

              const Icon = details.icon;

              const related =
                notification.relatedId &&
                typeof notification.relatedId === "object"
                  ? notification.relatedId
                  : null;

              const isSession =
                notification.relatedModel === "Session" ||
                notification.type === "session_invitation" ||
                notification.type === "session_update";

              const exchange = !isSession ? related : null;
              const session = isSession ? related : null;

              const canRespondToExchange =
                notification.type === "exchange_request" &&
                exchange?.status === "pending";

              const canRespondToSession =
                notification.type === "session_invitation" &&
                session?.status === "pending";

              return (
                <article
                  className={`notification-item ${
                    notification.isRead ? "is-read" : "is-unread"
                  }`}
                  key={notification._id}
                >
                  <div
                    className={`notification-type-icon ${details.color}`}
                  >
                    <Icon size={21} />
                  </div>

                  <div className="notification-content">
                    <div className="notification-title-row">
                      <h3>{details.title}</h3>

                      {!notification.isRead && (
                        <span className="unread-indicator">
                          New
                        </span>
                      )}
                    </div>

                    <p>{notification.message}</p>

                    {exchange && (
                      <div className="notification-exchange-details">
                        <h4>Exchange Details</h4>

                        <div className="exchange-skill-row">
                          <span>Skill offered by requester</span>
                          <strong>{exchange.skillOffered}</strong>
                        </div>

                        <div className="exchange-skill-row">
                          <span>Skill requested from you</span>
                          <strong>{exchange.skillRequested}</strong>
                        </div>

                        {exchange.message && (
                          <div className="exchange-message">
                            <span>Request Message</span>
                            <p>{exchange.message}</p>
                          </div>
                        )}

                        <div className="exchange-status">
                          <span>Current Status</span>
                          <strong className={`status-${exchange.status}`}>
                            {exchange.status?.toUpperCase()}
                          </strong>
                        </div>

                        {canRespondToExchange && (
                          <div className="exchange-action-buttons">
                            <button
                              className="exchange-accept-button"
                              disabled={Boolean(actionLoading)}
                              onClick={() =>
                                handleExchangeAction(
                                  exchange._id,
                                  "accepted"
                                )
                              }
                            >
                              <Check size={17} />
                              {actionLoading ===
                              `${exchange._id}-accepted`
                                ? "Accepting..."
                                : "Accept"}
                            </button>

                            <button
                              className="exchange-reject-button"
                              disabled={Boolean(actionLoading)}
                              onClick={() =>
                                handleExchangeAction(
                                  exchange._id,
                                  "rejected"
                                )
                              }
                            >
                              <XCircle size={17} />
                              {actionLoading ===
                              `${exchange._id}-rejected`
                                ? "Rejecting..."
                                : "Reject"}
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    {session && (
                      <div className="notification-exchange-details">
                        <h4>Session Details</h4>

                        <div className="exchange-skill-row">
                          <span>Session Title</span>
                          <strong>{session.title}</strong>
                        </div>

                        <div className="exchange-skill-row">
                          <span>Scheduled Date</span>
                          <strong>{formatDate(session.scheduledDate)}</strong>
                        </div>

                        <div className="exchange-skill-row">
                          <span>Duration</span>
                          <strong>{session.duration} minutes</strong>
                        </div>

                        {session.description && (
                          <div className="exchange-message">
                            <span>Description</span>
                            <p>{session.description}</p>
                          </div>
                        )}

                        {session.meetingLink && (
                          <div className="exchange-message">
                            <span>Meeting Link</span>
                            <a
                              href={session.meetingLink}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Open Meeting
                            </a>
                          </div>
                        )}

                        <div className="exchange-status">
                          <span>Current Status</span>
                          <strong className={`status-${session.status}`}>
                            {session.status?.toUpperCase()}
                          </strong>
                        </div>

                        {canRespondToSession && (
                          <div className="exchange-action-buttons">
                            <button
                              className="exchange-accept-button"
                              disabled={Boolean(actionLoading)}
                              onClick={() =>
                                handleSessionAction(
                                  session._id,
                                  "accepted"
                                )
                              }
                            >
                              <Check size={17} />
                              {actionLoading ===
                              `${session._id}-accepted`
                                ? "Accepting..."
                                : "Accept"}
                            </button>

                            <button
                              className="exchange-reject-button"
                              disabled={Boolean(actionLoading)}
                              onClick={() =>
                                handleSessionAction(
                                  session._id,
                                  "rejected"
                                )
                              }
                            >
                              <XCircle size={17} />
                              {actionLoading ===
                              `${session._id}-rejected`
                                ? "Rejecting..."
                                : "Reject"}
                            </button>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="notification-meta">
                      <span>
                        <Clock size={14} />
                        {formatDate(notification.createdAt)}
                      </span>

                      {notification.sender?.name && (
                        <span>
                          From: {notification.sender.name}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="notification-actions">
                    {!notification.isRead && (
                      <button
                        title="Mark as read"
                        onClick={() => markAsRead(notification._id)}
                      >
                        <Check size={18} />
                      </button>
                    )}

                    <button
                      title="Delete notification"
                      onClick={() =>
                        deleteNotification(notification._id)
                      }
                    >
                      <Trash2 size={18} />
                    </button>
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

export default Notifications;
