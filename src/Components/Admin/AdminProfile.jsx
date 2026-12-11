import React, { useContext, useEffect, useState } from "react";
import { Modal, Button } from "react-bootstrap";
import "../../Styles/AdminProfile.css";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import { Upload } from "lucide-react";

import toast, { Toaster } from "react-hot-toast";

import axios from "axios";

const AdminProfile = ({ showModal, handleClose }) => {
  const [adminProfile, setAdminProfile] = useState({
    username: "",
    profileImage: null,
  });

  const [profileImage, setProfileImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const navigate = useNavigate();
  const adminId = sessionStorage.getItem("adminId");

  useEffect(() => {
    const fetchAdminProfile = async () => {
      try {
        console.log("before the api call");

        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/admin/${adminId}/profile`
        );

        console.log(response.data);
        console.log("Profile Image URL:", response.data.profileImage);

        const { username, profileImage } = response.data;
        setAdminProfile({ username, profileImage });
      } catch (error) {
        console.error(
          "Error fetching admin profile:",
          error.response?.data || error.message
        );
      }
    };

    if (adminId) {
      fetchAdminProfile();
    }
  }, [adminId]);

  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setProfileImage(file);
      const reader = new FileReader();
      reader.onload = () => setPreviewImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSaveImage = async () => {
    try {
      if (!profileImage) {
        toast.error("Please upload an image first");
        return;
      }

      const formData = new FormData();
      formData.append("profileImage", profileImage);

      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/admin/${adminId}/profile-image`,
        formData
      );

      toast.success(response.data.message);
      setAdminProfile((prev) => ({
        ...prev,
        profileImage: response.data.profileImage,
      }));
      setPreviewImage(null);
    } catch (error) {
      console.error(
        "Error updating profile image:",
        error.response?.data || error.message
      );
      toast.error("Failed to update profile image");
    }
  };

  const handleLogout = () => {
    sessionStorage.clear();
    toast.success("Logout successful");

    setTimeout(() => {
      navigate("/login");
    }, 1000);
  };

  return (
    <>
      <Modal
        show={showModal}
        onHide={handleClose}
        className="right-side-modal-admin"
        backdrop="static"
        dialogClassName="right-modal-dialog-admin"
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title className="fw-bold fs-5 m-0">Admin Profile</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-0">
          <div className="admin-profile">
            {/* Profile Picture Section */}
            <div className="profile-picture-container-admin">
              <div className="profile-picture-admin">
                {previewImage ? (
                  <img
                    src={previewImage}
                    alt="Preview"
                    className="profile-image-admin"
                  />
                ) : adminProfile.profileImage ? (
                  <img
                    src={`${import.meta.env.VITE_API_URL}${adminProfile.profileImage}`}
                    alt="Profile"
                    className="profile-image-admin"
                  />
                ) : (
                  <div className="placeholder-image">Upload</div>
                )}
              </div>

              {/* Styled File Upload Button */}
              <div className="file-upload-container-admin">
                <input
                  id="file-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden-file-input"
                />
                <label
                  htmlFor="file-upload"
                  className="file-upload-btn-admin"
                >
                  <Upload className="upload-icon upload-icon-admin" />
                  <span>Choose File</span>
                </label>
              </div>
            </div>

            {/* User Details */}
            {console.log("admin profile:", adminProfile)}
            <h5 className="admin-profile-name">
              Admin : {adminProfile.username}
            </h5>

            <div className="admin-profile-actions">
              <Button variant="success" onClick={handleSaveImage}>
                Save Image
              </Button>
              <Button
                variant="danger"
                className="logout-button"
                onClick={handleLogout}
              >
                Logout
              </Button>
            </div>
          </div>
        </Modal.Body>
      </Modal>

      <Toaster
        position="top-center"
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

export default AdminProfile;