import React, { useContext, useEffect, useState } from "react";
import { Modal, Button } from "react-bootstrap";
import "../../Styles/UserProfile.css";
import { useNavigate } from "react-router-dom";
import { Upload } from "lucide-react";

import { UserContext } from "../../Context/UserContext";
import axios from "axios";

const UserProfile = ({ showModal, handleClose }) => {
  const [userProfile, setUserProfile] = useState({
    username: "",
    purpose: "",
    profileImage: null,
  });

  const [profileImage, setProfileImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const navigate = useNavigate();
  const userId = sessionStorage.getItem("userId");

  // Fetch user profile on initial load
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/user/${userId}/profile`
        );

        const { username, purpose, profileImage } = response.data;
        setUserProfile({ username, purpose, profileImage });
      } catch (error) {
        console.error(
          "Error fetching user profile:",
          error.response?.data || error.message
        );
      }
    };

    if (userId) {
      fetchUserProfile();
    }
  }, [userId]);

  // Handle image change for preview
  const handleImageChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      setProfileImage(file);
      const reader = new FileReader();
      reader.onload = () => setPreviewImage(reader.result);
      reader.readAsDataURL(file);
    }
  };

  // Save image to the server
  const handleSaveImage = async () => {
    try {
      if (!userId) {
        alert("User ID not found. Please log in again.");
        return;
      }

      if (!profileImage) {
        alert("Please upload an image first");
        return;
      }

      const formData = new FormData();
      console.log("File to upload:", profileImage);
      formData.append("profileImage", profileImage);
      console.log("FormData created 2nd:", formData);

      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/user/${userId}/profile-image`,
        formData
      );

      alert(response.data.message);
      setUserProfile((prev) => ({
        ...prev,
        profileImage: response.data.profileImage,
      }));
      setProfileImage(null);
      setPreviewImage(null);
    } catch (error) {
      console.error(
        "Error updating profile image:",
        error.response?.data || error.message
      );
      alert(error.response?.data?.message || "Failed to update profile image");
    }
  };

  const handleLogout = () => {
    sessionStorage.clear();
    navigate("/login");
  };

  return (
    <Modal
      show={showModal}
      onHide={handleClose}
      className="right-side-modal-user"
      backdrop="static"
      dialogClassName="right-modal-dialog"
      centered
    >
      <Modal.Header closeButton>
        <Modal.Title className="fw-bold fs-5 m-0">User Profile</Modal.Title>
      </Modal.Header>
      <Modal.Body className="p-0">
        <div className="user-profile">
          {/* Profile Picture Section */}
          <div className="profile-picture-container">
            <div className="profile-picture">
              {previewImage ? (
                <img
                  src={previewImage}
                  alt="Preview"
                  className="profile-image"
                />
              ) : userProfile.profileImage ? (
                <img
                  src={`${import.meta.env.VITE_API_URL}${
                    userProfile.profileImage
                  }`}
                  alt="Profile"
                  className="profile-image"
                />
              ) : (
                <div className="placeholder-image">Upload</div>
              )}
            </div>

            {/* Styled File Upload Button */}
            <div className="file-upload-container">
              <input
                id="file-upload"
                type="file"
                accept="image/png, image/jpeg, image/jpg"
                onChange={handleImageChange}
                className="hidden-file-input"
              />
              <label htmlFor="file-upload" className="file-upload-btn">
                <Upload className="upload-icon" aria-hidden="true" />
                <span>Choose File</span>
              </label>
            </div>
              <p className="file-upload-info">
                Only PNG, JPEG, and JPG files are allowed.
              </p>
          </div>

          {/* User Details */}
          <h5 className="user-profile-name">{userProfile.username}</h5>
          <p className="user-profile-goal">Goal: {userProfile.purpose}</p>

          <div className="profile-actions">
            <Button
              variant="success"
              onClick={handleSaveImage}
              className="save-profile-btn"
            >
              Save Image
            </Button>
            <Button onClick={handleLogout} className="logout-user-profile">
              Logout
            </Button>
          </div>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default UserProfile;