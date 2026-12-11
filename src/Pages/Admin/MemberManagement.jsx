// MemberManagement.jsx
import React, { useContext, useEffect, useState } from "react";
import { Plus, Edit2, Trash2, X, Check, Search } from "lucide-react";
import AssignTrainers from "../../Components/Admin/AssignTrainers";
import AdminHeader from "../../Components/Admin/AdminHeader";
import axios from "axios";
import { UserContext } from "../../Context/UserContext";
import "../../Styles/MemberManagement.css";

import toast, { Toaster } from "react-hot-toast";

const MemberManagement = () => {
  const {
    userName,
    fetchUserData,
    trainerName,
    setTrainerName,
    fetchTrainerData,
  } = useContext(UserContext);

  const [activeTab, setActiveTab] = useState("users");
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedUser, setSelectedUser] = useState(null);

  const [showUserForm, setShowUserForm] = useState(false);
  const [showTrainerForm, setShowTrainerForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    purpose: "Muscle Building",
  });

  const [trainerForm, setTrainerForm] = useState({
    name: "",
    email: "",
    specialization: "Muscle Building Coach",
  });

  const handleUserSubmit = async (e) => {
    e.preventDefault();

    if (!userForm.name || !userForm.email) {
      toast.error("All fields are required.");
      return;
    }

    try {
      console.log("before the response");
      if (editingId) {
        const response = await axios.put(
          `${import.meta.env.VITE_API_URL}/admin-user/${editingId}`,
          {
            username: userForm.name,
            email: userForm.email,
            purpose: userForm.purpose,
          }
        );
        toast.success("User updated successfully!");
        fetchUserData();
      } else {
        const response = await axios.post(
          `${import.meta.env.VITE_API_URL}/admin-userregister`,
          {
            username: userForm.name,
            email: userForm.email,
            password: userForm.password || "defaultpassword",
            purpose: userForm.purpose || "Muscle Building",
          }
        );
        console.log("recived resposne");
        toast.success("User registered successfully!");

        fetchUserData();
      }
      console.log(userName);

      setUserForm({
        name: "",
        email: "",
        purpose: "Muscle Building",
        password: "",
      });
      setShowUserForm(false);
      setEditingId(null);
    } catch (error) {
      console.error("Error during user registration:", error);
      toast.error("Error during user registration");
    }
  };

  const handleTrainerSubmit = async (e) => {
    e.preventDefault();

    const trainerData = {
      username: trainerForm.name,
      email: trainerForm.email,
      password: "defaultpassword",
      specialization: trainerForm.specialization,
    };

    try {
      console.log("Editing ID:", editingId);

      if (editingId !== null) {
        const response = await axios.put(
          `${import.meta.env.VITE_API_URL}/trainer/${editingId}`,
          trainerData
        );

        if (response.status === 200) {
          fetchTrainerData();
          toast.success("Trainer updated successfully!");
        }
      } else {
        console.log("Before posting for trainer register by admin");

        const response = await axios.post(
          `${import.meta.env.VITE_API_URL}/admin-trainerregister`,
          trainerData
        );

        if (response.status === 201) {
          fetchTrainerData();
          toast.success("Trainer registered successfully!");
        }
      }
      setTrainerForm({
        name: "",
        email: "",
        contact: "",
        specialization: "Muscle Building Coach",
      });
      setShowTrainerForm(false);
      setEditingId(null);
    } catch (error) {
      console.error(
        "Error managing trainer:",
        error.response?.data || error.message
      );
      toast.error("Operation failed");
    }
  };

  const handleEdit = (member, type) => {
    console.log("Editing Member:", member);

    if (type === "user") {
      setUserForm({
        name: member.username,
        email: member.email,
        purpose: member.purpose || member.specialization,
      });
      setShowUserForm(true);
      setEditingId(member._id);
      setSelectedUser(member);
    } else {
      setTrainerForm({
        name: member.username,
        email: member.email,
        specialization: member.specialization,
      });
      setShowTrainerForm(true);
      setEditingId(member._id);
    }
  };

  const handleDelete = async (id, type) => {
    try {
      if (type === "user") {
        if (window.confirm("Are you sure you want to delete this user?")) {
          const response = await axios.delete(
            `${import.meta.env.VITE_API_URL}/admin-user/${id}`
          );
          if (response.status === 200) {
            toast.success("User deleted successfully");
            fetchUserData();
          }
        }
      } else {
        console.log("before resonse");

        const response = await axios.delete(
          `${import.meta.env.VITE_API_URL}/trainer/${id}`
        );
        console.log("after response");
        console.log("Trainer deleted successfully:", response.data);

        if (response.status === 200) {
          console.log("entered inside");

          setTrainerName(trainerName.filter((trainer) => trainer.id !== id));
          toast.success("Trainer deleted successfully");
          fetchTrainerData();
        }
      }
    } catch (error) {
      console.error("Error deleting:", error);
      toast.error("Failed to delete");
    }
  };

  const filteredUsers = userName.filter(
    (user) =>
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredTrainers = trainerName.filter(
    (trainer) =>
      trainer.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trainer.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <>
      <AdminHeader />
      <div className="member-management-container">
        <div className="management-card-admin">
          <h2 className="card-title">Member Management</h2>

          {/* Search Bar */}
          <div className="search-bar-admin">
            <Search size={22} className="search-icon-member" />
            <input
              type="text"
              placeholder="Search by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          {/* Tabs */}
          <div className="tabss">
            <button
              type="button"
              className={`tab-buttonss ${activeTab === "users" ? "active" : ""}`}
              onClick={() => setActiveTab("users")}
            >
              Users
            </button>
            <button
              type="button"
              className={`tab-buttonss ${
                activeTab === "trainers" ? "active" : ""
              }`}
              onClick={() => setActiveTab("trainers")}
            >
              Trainers
            </button>
          </div>

          {/* Users Tab Content */}
          {activeTab === "users" && (
            <div className="tab-contentss">
              <button
                type="button"
                className="add-button-member-management"
                onClick={() => {
                  setShowUserForm(true);
                  setEditingId(null);
                  setUserForm({ name: "", email: "", contact: "" });
                }}
              >
                <Plus size={20} /> <span>Add New User</span>
              </button>

              {showUserForm && (
                <form className="member-form-2" onSubmit={handleUserSubmit}>
                  <input
                    type="text"
                    placeholder="Name"
                    value={userForm.name}
                    onChange={(e) =>
                      setUserForm({ ...userForm, name: e.target.value })
                    }
                    required
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={userForm.email}
                    onChange={(e) =>
                      setUserForm({ ...userForm, email: e.target.value })
                    }
                    required
                  />

                  {console.log("userForm ATT:", userForm)}

                  <select
                    value={userForm.purpose}
                    onChange={(e) =>
                      setUserForm({ ...userForm, purpose: e.target.value })
                    }
                    required
                  >
                    <option value="Muscle Building">Muscle Building</option>
                    <option value="Weight Loss">Weight Loss</option>
                    <option value="Endurance">Endurance</option>
                  </select>

                  <input
                    type="password"
                    placeholder="password"
                    value={userForm.password}
                    onChange={(e) =>
                      setUserForm({ ...userForm, password: e.target.value })
                    }
                  />
                  <div className="form-buttons-member-management">
                    <button
                      type="submit"
                      className="save-button-member-management"
                    >
                      <Check size={16} /> <span>Save</span>
                    </button>
                    <button
                      type="button"
                      className="cancel-button-member-management"
                      onClick={() => {
                        setShowUserForm(false);
                        setEditingId(null);
                      }}
                    >
                      <X size={16} /> <span>Cancel</span>
                    </button>
                  </div>
                </form>
              )}

              <div className="table-responsive-members">
                <table className="members-table-user">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>purpose</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user._id}>
                        <td>{user.username}</td>
                        <td>{user.email}</td>
                        <td>{user.purpose}</td>
                        <td>
                          <div className="action-buttons">
                            <button
                              type="button"
                              className="edit-button"
                              onClick={() => handleEdit(user, "user")}
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              type="button"
                              className="delete-button"
                              onClick={() => handleDelete(user._id, "user")}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Trainers Tab Content */}
          {activeTab === "trainers" && (
            <div className="tab-content-trainer">
              <button
                type="button"
                className="add-button-member-management"
                onClick={() => {
                  setShowTrainerForm(true);
                  setEditingId(null);
                  setTrainerForm({
                    name: "",
                    email: "",
                    specialization: "Muscle Building Coach",
                  });
                }}
              >
                <Plus size={20} /> <span>Add New Trainer</span>
              </button>

              {showTrainerForm && (
                <form
                  className="member-form-2"
                  onSubmit={handleTrainerSubmit}
                >
                  <input
                    type="text"
                    placeholder="Name"
                    value={trainerForm.name}
                    onChange={(e) =>
                      setTrainerForm({ ...trainerForm, name: e.target.value })
                    }
                    required
                  />
                  <input
                    type="email"
                    placeholder="Email"
                    value={trainerForm.email}
                    onChange={(e) =>
                      setTrainerForm({ ...trainerForm, email: e.target.value })
                    }
                    required
                  />

                  <select
                    value={trainerForm.specialization}
                    onChange={(e) =>
                      setTrainerForm({
                        ...trainerForm,
                        specialization: e.target.value,
                      })
                    }
                    required
                  >
                    <option value="Muscle Building Coach">
                      Muscle Building Coach
                    </option>
                    <option value="Weight Loss Coach">Weight Loss Coach</option>
                    <option value="Endurance Coach">Endurance Coach</option>
                  </select>

                  <div className="form-buttons-member-management">
                    <button
                      type="submit"
                      className="save-button-member-management"
                    >
                      <Check size={16} /> <span>Save</span>
                    </button>
                    <button
                      type="button"
                      className="cancel-button-member-management"
                      onClick={() => {
                        setShowTrainerForm(false);
                        setEditingId(null);
                      }}
                    >
                      <X size={16} /> <span>Cancel</span>
                    </button>
                  </div>
                </form>
              )}

              <div className="table-responsive-members">
                <table className="members-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Specialization</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTrainers.map((trainer) => (
                      <tr key={trainer._id}>
                        <td>{trainer.username}</td>
                        <td>{trainer.email}</td>
                        <td>{trainer.specialization}</td>
                        <td>
                          <div className="action-buttons">
                            <button
                              type="button"
                              className="edit-button"
                              onClick={() => handleEdit(trainer, "trainer")}
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              type="button"
                              className="delete-button"
                              onClick={() =>
                                handleDelete(trainer._id, "trainer")
                              }
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
        <AssignTrainers
          users={userName}
          trainers={trainerName}
          selectedUser={selectedUser}
        />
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

export default MemberManagement;