import React, { useState, useEffect } from "react";
import axios from "axios";
import { Send, Search, X } from "lucide-react";
import "../../Styles/SendMessages.css";
import AdminHeader from "../../Components/Admin/AdminHeader";
import moment from "moment";
import toast, { Toaster } from "react-hot-toast";
import { Trash2 } from "lucide-react";

import { socket } from "../../socket";

const SendMessages = () => {
  const [activeTab, setActiveTab] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [showMessageForm, setShowMessageForm] = useState(true);
  const [messageHistory, setMessageHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [messageForm, setMessageForm] = useState({
    subject: "",
    message: "",
    recipients: "all",
  });

  const hasContent =
    messageForm.subject.trim() !== "" ||
    messageForm.message.trim() !== "" ||
    messageForm.recipients !== "all";

  useEffect(() => {
    const debounceTimer = setTimeout(() => {
      fetchMessages();
    }, 300);

    return () => clearTimeout(debounceTimer);
  }, [activeTab, searchTerm]);

  // Real-time Socket.IO listener for admin broadcasts
  useEffect(() => {
    if(!socket.connected) {
      socket.connect();
    }

    const onConnect = () =>{
      console.log("Admin Socket connected",socket.id);
    }

    const handleIncomingAdminMessage = (payload) => {
      console.log("Inside handleIncomingAdminMessage in admin:", payload);

      if (payload?.type !== "admin" || !payload?.message) return;

      const incoming = payload.message;
      console.log("Incoming admin message 45:", incoming);

      // Check active tab filter
      const matchesTab =
        activeTab === "all" ||
        (activeTab === "users" && incoming.sentTo === "Users") ||
        (activeTab === "trainers" && incoming.sentTo === "Trainers");

      // Check active search filter
      const term = searchTerm.trim().toLowerCase();
      console.log("Search term in handleIncomingAdminMessage:", term);
      const matchesSearch =
        !term ||
        incoming.subject?.toLowerCase().includes(term) ||
        incoming.message?.toLowerCase().includes(term);

        console.log("matchesTab:", matchesTab, "matchesSearch:", matchesSearch);

      if (matchesTab && matchesSearch) {
        setMessageHistory((prev) => {
          const alreadyExists = prev.some((m) => m._id === incoming._id);
          return alreadyExists ? prev : [incoming, ...prev];
        });
      }

      console.log("last line of handleIncomingAdminMessage in admin");
    };

    const handleDeletedAdminMessage = (payload) => {
      if (payload?.source === "admin" && payload?.messageId) {
        setMessageHistory((prev) =>
          prev.filter((m) => m._id !== payload.messageId)
        );
      }
    };

    socket.on("connect", onConnect);
    socket.on("new_incoming_message", handleIncomingAdminMessage);
    socket.on("message_deleted", handleDeletedAdminMessage);

    return () => {
      socket.off("connect", onConnect);
      socket.off("new_incoming_message", handleIncomingAdminMessage);
      socket.off("message_deleted", handleDeletedAdminMessage);
    };
  }, [activeTab, searchTerm]);

  
  const handleDeleteMessage = async (messageId) => {
    console.log("Attempting to delete message with ID:", messageId);
    if (!messageId || deletingId) return;

    try{
      console.log("Inside try block of handleDeleteMessage");
      setDeletingId(messageId);
      setError(null);

      const response = await axios.delete(
        `${import.meta.env.VITE_API_URL}/messages/${messageId}`
      );
      console.log("Delete response:", response.data);

      setMessageHistory((prev) => prev.filter((msg) => msg._id !== messageId));
      toast.success("Message deleted successfully");

    }catch(error){
      console.error("Error deleting message:", error);
      const errMsg = error.response?.data?.message || "Failed to delete message";
    setError(errMsg);
    toast.error(errMsg);
    } finally {
    setDeletingId(null);
  }
  }

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/messages?type=${activeTab}&search=${searchTerm}`
      );
      setMessageHistory(response.data.data.messages);
    } catch (error) {
      console.error("Error fetching messages:", error);
      setError("Failed to load messages");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);

      if (!messageForm.recipients) {
        setError("Please select a recipient group");
        alert("Please select a recipient group");
        return;
      }

      const sentRecipients = messageForm.recipients;

      await axios.post(`${import.meta.env.VITE_API_URL}/messages`, {
        subject: messageForm.subject,
        message: messageForm.message,
        recipients: sentRecipients,
      });

      setMessageForm({
        subject: "",
        message: "",
        recipients: "all",
      });

      toast.success(`Message sent successfully to ${sentRecipients}!`);
    } catch (error) {
      console.error("Error sending message:", error);
      toast.error(`Failed to send message to ${messageForm.recipients}`);
    } finally {
      setLoading(false);
    }
  };

  const handleClear = () => {
    setMessageForm({
      subject: "",
      message: "",
      recipients: "all",
    });
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchTerm("");
  };

  return (
    <>
      <AdminHeader />
      <div className="member-management-containers">
        <div className="glassmorphic-card-member-management">
          <h2 className="card-title-send">Send Messages</h2>

          {showMessageForm && (
            <form className="member-form-send-message" onSubmit={handleSubmit}>
              <input
                type="text"
                placeholder="Subject"
                value={messageForm.subject}
                onChange={(e) =>
                  setMessageForm({ ...messageForm, subject: e.target.value })
                }
                required
                disabled={loading}
              />
              <textarea
                placeholder="Message"
                value={messageForm.message}
                onChange={(e) =>
                  setMessageForm({ ...messageForm, message: e.target.value })
                }
                required
                disabled={loading}
              />
              <div className="form-buttons">
                <select
                  value={messageForm.recipients}
                  onChange={(e) =>
                    setMessageForm({
                      ...messageForm,
                      recipients: e.target.value,
                    })
                  }
                  className="styled-select"
                  required
                  disabled={loading}
                >
                  <option value="all">All Members</option>
                  <option value="users">Users Only</option>
                  <option value="trainers">Trainers Only</option>
                </select>
                <button
                  type="submit"
                  className="save-button-send"
                  disabled={loading}
                >
                  <Send size={16} />
                  <span>{loading ? "Sending..." : "Send Message"}</span>
                </button>
                {hasContent && (
                  <button
                    type="button"
                    className="cancel-button-send"
                    onClick={handleClear}
                    disabled={loading}
                  >
                    <X size={16} /> <span>Clear</span>
                  </button>
                )}
              </div>
            </form>
          )}

          {error && <div className="error-message">{error}</div>}
        </div>

        <div className="glassmorphic-card-member-management">
          <div className="message-history-wrapper">
            <div className="tabsss">
              <button
                type="button"
                className={`tab-button ${activeTab === "all" ? "active" : ""}`}
                onClick={() => handleTabChange("all")}
              >
                All Messages
              </button>
              <button
                type="button"
                className={`tab-button ${
                  activeTab === "users" ? "active" : ""
                }`}
                onClick={() => handleTabChange("users")}
              >
                User Messages
              </button>
              <button
                type="button"
                className={`tab-button ${
                  activeTab === "trainers" ? "active" : ""
                }`}
                onClick={() => handleTabChange("trainers")}
              >
                Trainer Messages
              </button>
            </div>

            <div className="search-bar-send">
            <Search size={20} />
            <input
              type="text"
              placeholder="Search messages..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

            <div className="table-responsive-send">
              <table className="members-table my-4">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Subject</th>
                    <th>Message</th>
                    <th>Sent To</th>
                    <th>Delete</th>
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan="5" className="text-center py-4">
                        Loading...
                      </td>
                    </tr>
                  ) : messageHistory.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center py-4"
                        style={{ color: "red" }}
                      >
                        No messages found
                      </td>
                    </tr>
                  ) : (
                    messageHistory.map((msg) => (
                      <tr key={msg._id}>
                        <td style={{ textAlign: "center" }}>
                          {moment(msg.date).format("DD-MM-YYYY")}
                        </td>
                        <td style={{ textAlign: "center" }}>{msg.subject}</td>
                        <td style={{ textAlign: "center" }}>
                          {msg.message.length > 50
                            ? `${msg.message.substring(0, 50)}...`
                            : msg.message}
                        </td>
                        <td style={{ textAlign: "center" }}>{msg.sentTo}</td>
                        <td style={{ textAlign: "center" }}>
                          <button
                            type="button"
                            className="btn btn-danger"
                            disabled={deletingId === msg._id}
                            onClick={() => handleDeleteMessage(msg._id)}
                          >
                            <Trash2 size={18} aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#363636",
            color: "#fff",
            zIndex: 7,
          },
          success: {
            iconTheme: {
              primary: "#4CAF50",
              secondary: "#fff",
            },
          },
          error: {
            iconTheme: {
              primary: "#FF5252",
              secondary: "#fff",
            },
          },
        }}
      />
    </>
  );
};

export default SendMessages;