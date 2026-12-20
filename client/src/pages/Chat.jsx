
import { useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle, Send, RefreshCw, ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

import api from "../lib/api";
import { useAuth } from "../context/AuthContext";
import { getNotificationSocket } from "../notificationSocket";
import "./Chat.css";

function Chat() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [chats, setChats] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messages, setMessages] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const bottomRef = useRef(null);

  const currentUserId = user?._id || user?.id;

  const getOtherUser = (exchange) => {
    const requester = exchange?.requester;
    const receiver = exchange?.receiver;

    return String(requester?._id || requester) === String(currentUserId)
      ? receiver
      : requester;
  };

  const loadChats = useCallback(async () => {
    try {
      setError("");
      const response = await api.get("/chat");
      setChats(response.data.chats || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load conversations.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadMessages = useCallback(async (exchangeId) => {
    try {
      setMessagesLoading(true);
      setError("");

      const response = await api.get(
        `/chat/${exchangeId}/messages`
      );

      setMessages(response.data.messages || []);

      setChats((previous) =>
        previous.map((chat) =>
          String(chat.exchange._id) === String(exchangeId)
            ? { ...chat, unreadCount: 0 }
            : chat
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load messages.");
    } finally {
      setMessagesLoading(false);
    }
  }, []);

  useEffect(() => {
    loadChats();
  }, [loadChats]);

  useEffect(() => {
    if (!selectedChat) return;

    loadMessages(selectedChat.exchange._id);
  }, [selectedChat, loadMessages]);

  useEffect(() => {
    const socket = getNotificationSocket();

    if (!socket) return;

    const handleNewMessage = (newMessage) => {
      const activeExchangeId = selectedChat?.exchange?._id;

      if (
        activeExchangeId &&
        String(newMessage.exchange) === String(activeExchangeId)
      ) {
        setMessages((previous) => {
          const exists = previous.some(
            (message) => message._id === newMessage._id
          );

          return exists ? previous : [...previous, newMessage];
        });

        loadMessages(activeExchangeId);
      }

      loadChats();
    };

    socket.on("new_message", handleNewMessage);

    return () => {
      socket.off("new_message", handleNewMessage);
    };
  }, [selectedChat, loadChats, loadMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (event) => {
    event.preventDefault();

    if (!content.trim() || !selectedChat || sending) return;

    try {
      setSending(true);
      setError("");

      const exchangeId = selectedChat.exchange._id;

      const response = await api.post(
        `/chat/${exchangeId}/messages`,
        { content: content.trim() }
      );

      const sentMessage = response.data.chatMessage;

      setMessages((previous) => {
        const exists = previous.some(
          (message) => message._id === sentMessage._id
        );

        return exists ? previous : [...previous, sentMessage];
      });

      setContent("");
      loadChats();
    } catch (err) {
      setError(err.response?.data?.message || "Message could not be sent.");
    } finally {
      setSending(false);
    }
  };

  const formatTime = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="chat-page">
      <div className="chat-header">
        <button
          className="chat-back-button"
          onClick={() => navigate("/dashboard")}
        >
          <ArrowLeft size={18} />
          Dashboard
        </button>

        <div>
          <h1>Messages</h1>
          <p>Connect and communicate with your skill exchange partners.</p>
        </div>
      </div>

      {error && <div className="chat-error">{error}</div>}

      <div className="chat-layout">
        <aside className="chat-sidebar">
          <div className="chat-sidebar-heading">
            <h2>Conversations</h2>
            <button
              onClick={loadChats}
              className="chat-refresh-button"
              title="Refresh conversations"
            >
              <RefreshCw size={17} />
            </button>
          </div>

          {loading ? (
            <p className="chat-empty">Loading conversations...</p>
          ) : chats.length === 0 ? (
            <div className="chat-empty">
              <MessageCircle size={34} />
              <p>No conversations yet.</p>
              <small>Accept a skill exchange to start chatting.</small>
            </div>
          ) : (
            <div className="chat-list">
              {chats.map((chat) => {
                const otherUser = getOtherUser(chat.exchange);
                const active =
                  selectedChat?.exchange?._id === chat.exchange._id;

                return (
                  <button
                    key={chat.exchange._id}
                    className={`chat-list-item ${active ? "active" : ""}`}
                    onClick={() => setSelectedChat(chat)}
                  >
                    <div className="chat-avatar">
                      {otherUser?.name?.charAt(0)?.toUpperCase() || "U"}
                    </div>

                    <div className="chat-list-details">
                      <strong>{otherUser?.name || "SkillSwap Member"}</strong>

                      <span>
                        {chat.lastMessage?.content ||
                          `${chat.exchange.skillOffered} ↔ ${chat.exchange.skillRequested}`}
                      </span>
                    </div>

                    {chat.unreadCount > 0 && (
                      <span className="chat-unread">
                        {chat.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        <section className="chat-conversation">
          {!selectedChat ? (
            <div className="chat-welcome">
              <MessageCircle size={58} />
              <h2>Your Messages</h2>
              <p>Select a conversation to start chatting.</p>
            </div>
          ) : (
            <>
              <div className="chat-conversation-header">
                <div className="chat-avatar">
                  {getOtherUser(selectedChat.exchange)?.name
                    ?.charAt(0)
                    ?.toUpperCase() || "U"}
                </div>

                <div>
                  <h2>
                    {getOtherUser(selectedChat.exchange)?.name ||
                      "SkillSwap Member"}
                  </h2>
                  <p>Skill exchange conversation</p>
                </div>
              </div>

              <div className="chat-messages">
                {messagesLoading ? (
                  <p className="chat-empty">Loading messages...</p>
                ) : messages.length === 0 ? (
                  <div className="chat-empty">
                    <MessageCircle size={34} />
                    <p>No messages yet.</p>
                    <small>Send a message to start the conversation.</small>
                  </div>
                ) : (
                  messages.map((message) => {
                    const isMine =
                      String(message.sender?._id || message.sender) ===
                      String(currentUserId);

                    return (
                      <div
                        key={message._id}
                        className={`chat-message-row ${
                          isMine ? "mine" : "theirs"
                        }`}
                      >
                        <div className="chat-message-bubble">
                          <p>{message.content}</p>
                          <span>{formatTime(message.createdAt)}</span>
                        </div>
                      </div>
                    );
                  })
                )}

                <div ref={bottomRef} />
              </div>

              <form className="chat-compose" onSubmit={sendMessage}>
                <input
                  type="text"
                  value={content}
                  onChange={(event) => setContent(event.target.value)}
                  placeholder="Type your message..."
                  maxLength={2000}
                  disabled={sending}
                />

                <button
                  type="submit"
                  disabled={!content.trim() || sending}
                  title="Send message"
                >
                  <Send size={19} />
                  {sending ? "Sending..." : "Send"}
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </div>
  );
}

export default Chat;
