import React, { useState, useEffect, useContext, useRef } from "react";
import axios from "axios";
import { Plus, Trash2, Calendar, Search } from "lucide-react";
import "../../Styles/MessagesUser.css";
import { UserContext } from "../../Context/UserContext";
import moment from "moment";
import Header from "../../Components/Header";
import { MessageContext } from "../../Context/MessageContext";
import mail from "../../assets/mail.png";
import toast, { Toaster } from "react-hot-toast";
import { socket } from "../../socket";

const MessagesUser = () => {
  const { userName } = useContext(UserContext);
  const users = userName.map((user) => user.username);
  const { setMessagesUpdated } = useContext(MessageContext);
  console.log("setMessagesUpdated is:", setMessagesUpdated);

  const [activeTab, setActiveTab] = useState("sent");
  const [messagesSent, setMessagesSent] = useState([]);
  const [adminMessagesReceived, setAdminMessagesReceived] = useState([]);
  const [trainerMessagesReceived, setTrainerMessagesReceived] = useState([]);
  const [assignedTrainerId, setAssignedTrainerId] = useState(null);
  const [isTrainerTyping, setIsTrainerTyping] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [newMessage, setNewMessage] = useState("");
  const [selectedUser, setSelectedUser] = useState("");

  const typingTimeoutRef = useRef(null);
  const userId = sessionStorage.getItem("userId");
  console.log("userId is:", userId);
  const token = sessionStorage.getItem("userToken");
  console.log("userToken is:", token);

  useEffect(() => {
    fetchReceivedMessages();
    fetchSentMessages();
    fetchAssignedTrainer();
  }, []);

  // Connect Socket.IO, join user's private room, and listen for live events
  useEffect(() => {
    if (!userId) return;

    socket.connect();
    socket.emit("join_room", userId);

    const handleIncomingMessage = ({ type, message }) => {
      if (!message) return;

      if (type === "trainer") {
        setTrainerMessagesReceived((prev) => {
          const exists = prev.some((item) => item._id === message._id);
          return exists ? prev : [message, ...prev];
        });
        toast.success("New message from your trainer");

      } else if (type === "admin") {
        if (message.sentTo !== "Users" && message.sentTo !== "All Members") {
          return;
        }

        setAdminMessagesReceived((prev) => {
          const exists = prev.some((item) => item._id === message._id);
          return exists ? prev : [message, ...prev];
        });
        toast.success("New message from admin");
      }

      setMessagesUpdated((prev) => !prev);
    };

    const handleMessageApproved = ({ message }) => {


      if (message?._id) {
        setMessagesSent((prev) =>
          prev.map((item) =>
            item._id === message._id
              ? {
                  ...item,
                  status: "approved",
                  seen: true,
                  approvedAt: message.approvedAt || new Date().toISOString(),
                }
              : item
          )
        );
      }


      toast.success(
        message?.text
          ? `Trainer approved: "${message.text}"`
          : "Your message was approved by your trainer"
      );
      setMessagesUpdated((prev) => !prev);
    };





    const handleMessageDeleted = ({ messageId, source }) => {
      if (!messageId) return;

      if (source === "trainer_to_user" || !source) {
        setTrainerMessagesReceived((prev) =>
          prev.filter((msg) => msg._id !== messageId)
        );
      } else if (source === "admin") {
        setAdminMessagesReceived((prev) =>
          prev.filter((msg) => msg._id !== messageId)
        );
      }
    };

    

    const handleUserTyping = () => setIsTrainerTyping(true);
    const handleUserStopTyping = () => setIsTrainerTyping(false);

    socket.on("new_incoming_message", handleIncomingMessage);
    socket.on("message_approved", handleMessageApproved);
    socket.on("message_deleted", handleMessageDeleted);
    socket.on("user_typing", handleUserTyping);
    socket.on("user_stop_typing", handleUserStopTyping);

    return () => {
      socket.off("new_incoming_message", handleIncomingMessage);
      socket.off("message_approved", handleMessageApproved);
      socket.off("message_deleted", handleMessageDeleted);
      socket.off("user_typing", handleUserTyping);
      socket.off("user_stop_typing", handleUserStopTyping);
      socket.disconnect();
    };
  }, [userId, setMessagesUpdated]);

  const fetchAssignedTrainer = async () => {
    if (!userId) return;
    try {
      const trainerResponse = await axios.get(
        `${import.meta.env.VITE_API_URL}/user-messages/${userId}`
      );
      if (trainerResponse.data?.trainerId) {
        setAssignedTrainerId(trainerResponse.data.trainerId);
      }
    } catch (err) {
      console.error("Failed to fetch assigned trainer:", err);
    }
  };

  const fetchReceivedMessages = async () => {
    try {
      setLoading(true);
      console.log("inside the fetchReceivedMessages");

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/fetch-all-user-messages`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      console.log("response what i got:", response);

      const { adminMessages, trainerMessages } = response.data.data;

      console.log("Admin Messages:", adminMessages);
      console.log("Trainer Messages:", trainerMessages);

      const allAdminMessages = [...adminMessages];
      const allTrainerMessages = [...trainerMessages];

      allAdminMessages.sort(
        (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
      );
      allTrainerMessages.sort(
        (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
      );

      setAdminMessagesReceived(allAdminMessages);
      setTrainerMessagesReceived(allTrainerMessages);
    } catch (error) {
      console.error(
        "Error fetching messages:",
        error.response ? error.response.data : error.message
      );
      toast.error("Error fetching messages");
    } finally {
      setLoading(false);
    }
  };

  console.log(adminMessagesReceived);
  console.log(trainerMessagesReceived);

  const fetchSentMessages = async () => {
    try {
      setLoading(true);
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/user-sent-messages/${userId}`
      );
      setMessagesSent(response.data.messages || []);
    } catch (error) {
      toast.error("Failed to load sent messages");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setNewMessage(e.target.value);

    if (!assignedTrainerId) return;
    socket.emit("typing", { toRoomId: assignedTrainerId, senderName: "Member" });

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("stop_typing", { toRoomId: assignedTrainerId });
    }, 1200);
  };

  const userMessageToTrainer = async (userId, messageText) => {
    try {
      console.log("Inside the userMessageToTrainer function");
      console.log("Fetching trainer for user:", userId);

      if (!messageText) {
        console.error("Message text is required");
        return;
      }

      let trainerId = assignedTrainerId;
      if (!trainerId) {
        const trainerResponse = await axios.get(
          `${import.meta.env.VITE_API_URL}/user-messages/${userId}`
        );
        console.log("trainerResponse is:", trainerResponse);

        if (!trainerResponse.data.trainerId) {
          console.error("No trainer assigned to this user.");
          return;
        }

        trainerId = trainerResponse.data.trainerId;
        setAssignedTrainerId(trainerId);
      }

      console.log("Trainer ID fetched:", trainerId);

      const newMessagePayload = {
        trainer: trainerId,
        user: userId,
        text: messageText,
        timestamp: new Date(),
      };

      console.log("after newMessage");
      console.log("Sending message:", newMessagePayload);
      const response = await axios.post(
        `${import.meta.env.VITE_API_URL}/user-messages`,
        newMessagePayload,
        {
          headers: { "Content-Type": "application/json" },
        }
      );

      console.log("Message sent successfully:", response.data);
      toast.success("Message sent successfully");
      return response.data;
    } catch (error) {
      console.error(
        "Error at the frontend userMessageToTrainer",
        error.response ? error.response.data : error.message
      );
      toast.error("Error at sending message");
      throw error;
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim()) {
      setError("Please enter a message");
      return;
    }
    try {
      await userMessageToTrainer(userId, newMessage);
      if (assignedTrainerId) {
        socket.emit("stop_typing", { toRoomId: assignedTrainerId });
      }
      setNewMessage("");
      await fetchSentMessages();
      setError(null);

      setMessagesUpdated((prev) => !prev);
    } catch (error) {
      toast.error("Failed to send message. Please try again.");
    }
  };

  const handleDeleteMessage = async (id) => {
    try {
      setLoading(true);
      console.log("before the response in handleDeleteMessage");
      console.log("Deleting message with ID:", id);

      const response = await axios.delete(
        `${import.meta.env.VITE_API_URL}/delete-usermessages/${id}`
      );
      console.log("After the response in handleDeleteMessage", response.data);
      toast.success("Deleted Message Successfully");
      await fetchSentMessages();
    } catch (error) {
      console.error("Error deleting message:", error);
      toast.error("Failed to delete message");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <div className="message-management-container-message-user">
        <div className="management-card-message-user">
          <h2 className="card-title-message-user">Message Management</h2>

          {error && <div className="error-message">{error}</div>}
          {isTrainerTyping && (
            <div className="typing-indicator">Trainer is typing...</div>
          )}

          <div className="tabs-message-user">
            <button
              type="button"
              className={`tab-button ${activeTab === "sent" ? "active" : ""}`}
              onClick={() => setActiveTab("sent")}
            >
              Sent Messages
            </button>
            <button
              type="button"
              className={`tab-button ${
                activeTab === "received" ? "active" : ""
              }`}
              onClick={() => setActiveTab("received")}
            >
              Received Messages
            </button>
          </div>

          {activeTab === "sent" && (
            <div className="tab-content-message-user">
              <div className="message-input">
                <div className="search-bar-message-user">
                  <Search size={19} aria-hidden="true" />
                  <input
                    type="text"
                    placeholder="Write a message to trainer..."
                    value={newMessage}
                    onChange={handleInputChange}
                    onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                    disabled={loading}
                  />
                </div>
                <button
                  type="button"
                  className="message-send-button"
                  onClick={handleSendMessage}
                  disabled={loading || !newMessage.trim()}
                >
                  <Plus size={17} aria-hidden="true" />
                  <span>Send</span>
                </button>
              </div>

              <div className="table-responsive-wrapper">
                <table className="messages-table">
                  <thead>
                    <tr>
                      <th style={{ textAlign: "center" }}>Message</th>
                      <th style={{ textAlign: "center" }}>Date</th>
                      <th style={{ textAlign: "center" }}>Status</th>
                      <th className="actions-col" style={{ textAlign: "center" }}>
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody style={{ textAlign: "center" }}>
                    {loading ? (
                      <tr>
                        <td colSpan="4" className="loading">
                          Loading...
                        </td>
                      </tr>
                    ) : messagesSent.length === 0 ? (
                      <tr>
                        <td colSpan="4" className="text-center empty-cell">
                          No messages sent
                        </td>
                      </tr>
                    ) : (
                      messagesSent.map((msg) => {
                        const isApproved =
                          msg.status === "approved" || msg.seen === true;

                        return (
                          <tr key={msg._id}>
                            <td className="message-text-cell">{msg.text}</td>
                            <td>
                              <div className="date-display">
                                <Calendar size={16} aria-hidden="true" />
                                <span>
                                  {moment(msg.timestamp).format("DD-MM-YYYY")}
                                </span>
                              </div>
                            </td>
                            <td>
                              {isApproved ? (
                                <span
                                  style={{
                                    color: "#4CAF50",
                                    fontWeight: "600",
                                  }}
                                >
                                  Approved
                                  {msg.approvedAt
                                    ? ` (${moment(msg.approvedAt).format("HH:mm")})`
                                    : ""}
                                </span>
                              ) : (
                                <span style={{ color: "#94a3b8" }}>
                                  Pending
                                </span>
                              )}
                            </td>
                            <td className="actions-cell">
                              <button
                                type="button"
                                className="delete-button"
                                onClick={() => handleDeleteMessage(msg._id)}
                                disabled={loading}
                                aria-label="Delete message"
                              >
                                <Trash2 size={18} aria-hidden="true" />
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeTab === "received" && (
            <div className="tab-contents-before">
              <div className="tab-content-new">
                <h4>Admin Messages</h4>
                <div className="table-responsive-wrapper">
                  <table className="messages-table">
                    <thead>
                      <tr>
                        <th style={{ textAlign: "center" }}>Message</th>
                        <th style={{ textAlign: "center" }}>Subject</th>
                        <th style={{ textAlign: "center" }}>From</th>
                        <th style={{ textAlign: "center" }}>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="4" className="loading">
                            Loading...
                          </td>
                        </tr>
                      ) : adminMessagesReceived.length === 0 ? (
                        <tr>
                          <td colSpan="4" className="text-center empty-cell">
                            No messages received
                          </td>
                        </tr>
                      ) : (
                        adminMessagesReceived.map((msg) => (
                          <tr key={msg._id}>
                            <td className="message-text-cell" style={{ textAlign: "center" }}>
                              {msg.message}
                            </td>
                            <td style={{ textAlign: "center" }}>{msg.subject}</td>
                            <td style={{ textAlign: "center" }}>Admin</td>
                            <td style={{ textAlign: "center" }}>
                              <div className="date-display">
                                <Calendar size={16} aria-hidden="true" />
                                <span>
                                  {moment(msg.date).format("DD-MM-YYYY")}
                                </span>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="tab-content-new">
                <h4>Trainer Messages</h4>
                <div className="table-responsive-wrapper">
                  <table className="messages-table">
                    <thead>
                      <tr>
                        <th style={{ textAlign: "center" }}>Message</th>
                        <th style={{ textAlign: "center" }}>From</th>
                        <th style={{ textAlign: "center" }}>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {loading ? (
                        <tr>
                          <td colSpan="3" className="loading">
                            Loading...
                          </td>
                        </tr>
                      ) : trainerMessagesReceived.length === 0 ? (
                        <tr>
                          <td colSpan="3" className="text-center empty-cell">
                            No messages received
                          </td>
                        </tr>
                      ) : (
                        trainerMessagesReceived.map((msg) => (
                          <tr key={msg._id}>
                            <td className="message-text-cell" style={{ textAlign: "center" }}>
                              {msg.text}
                            </td>
                            <td style={{ textAlign: "center" }}>Trainer</td>
                            <td style={{ textAlign: "center" }}>
                              <div className="date-display">
                                <Calendar size={16} aria-hidden="true" />
                                <span>
                                  {moment(msg.date).format("DD-MM-YYYY")}
                                </span>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#363636",
            color: "#fff",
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

export default MessagesUser;