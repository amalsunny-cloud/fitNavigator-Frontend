import React, { useContext, useEffect, useState } from "react";
import { Modal, Button } from "react-bootstrap";
import "../../Styles/TrainerProfile.css";
import { useNavigate } from "react-router-dom";
import { UserContext } from "../../Context/UserContext";
import { Upload } from "lucide-react";

import axios from "axios";
import toast, { Toaster } from "react-hot-toast";

const TrainerProfile = ({ showModal, handleClose }) => {
  const [trainerProfile, setTrainerProfile] = useState({
    username: "",
    specialization: "",
    profileImage: null,
  });

  const [profileImage, setProfileImage] = useState(null);
  const [previewImage, setPreviewImage] = useState(null);
  const navigate = useNavigate();
  const trainerId = sessionStorage.getItem("trainerId");

  // Fetch trainer profile on initial load
  useEffect(() => {
    const fetchTrainerProfile = async () => {
      try {
        console.log("before the api call");

        const response = await axios.get(
          `${import.meta.env.VITE_API_URL}/trainer/${trainerId}/profile`
        );

        console.log(response.data);
        console.log("Profile Image URL:", response.data.profileImage);

        const { username, specialization, profileImage } = response.data;
        setTrainerProfile({ username, specialization, profileImage });
      } catch (error) {
        console.error(
          "Error fetching trainer profile:",
          error.response?.data || error.message
        );
        toast.error("Error fetching trainer profile");
      }
    };

    if (trainerId) {
      fetchTrainerProfile();
    }
  }, [trainerId]);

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

  const handleSaveImage = async () => {
    try {
      if (!profileImage) {
        toast.error("Please upload an image first");
        return;
      }

      const formData = new FormData();
      formData.append("profileImage", profileImage);

      const response = await axios.put(
        `${import.meta.env.VITE_API_URL}/trainer/${trainerId}/profile-image`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );

      toast.success(response.data.message);
      setTrainerProfile((prev) => ({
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

    toast.success("Logout successfully");
    setTimeout(() => {
      navigate("/login");
    }, 1000);
  };

  return (
    <>
      <Modal
        show={showModal}
        onHide={handleClose}
        className="right-side-modal-trainer"
        backdrop="static"
        dialogClassName="right-modal-dialog-trainer"
        centered
      >
        <Modal.Header closeButton className="close-modal">
          <Modal.Title className="fw-bold fs-5 m-0">Trainer Profile</Modal.Title>
        </Modal.Header>
        <Modal.Body className="p-0">
          <div className="trainer-profile">
            {/* Profile Picture Section */}
            <div className="profile-picture-container-trainer">
              <div className="profile-picture-trainer">
                {previewImage ? (
                  <img
                    src={previewImage}
                    alt="Preview"
                    className="profile-image-trainer"
                  />
                ) : trainerProfile.profileImage ? (
                  <img
                    src={`${import.meta.env.VITE_API_URL}${trainerProfile.profileImage}`}
                    alt="Profile"
                    className="profile-image-trainer"
                  />
                ) : (
                  <div className="placeholder-image">Upload</div>
                )}
              </div>

              {/* Styled File Upload Button */}
              <div className="file-upload-container-trainer">
                <input
                  id="file-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden-file-input"
                />
                <label
                  htmlFor="file-upload"
                  className="file-upload-btn-trainer"
                >
                  <Upload className="upload-icon" />
                  <span>Choose File</span>
                </label>
              </div>
            </div>

            {/* User Details */}
            <h5 className="trainer-profile-name">
              Trainer : {trainerProfile.username}
            </h5>
            <p className="trainer-profile-specialist">
              Specialist: {trainerProfile.specialization}
            </p>

            <div className="trainer-profile-actions">
              <Button variant="success" onClick={handleSaveImage}>
                Save Image
              </Button>
              <Button
                variant="danger"
                onClick={handleLogout}
                className="logout-button"
              >
                Logout
              </Button>
            </div>
          </div>
        </Modal.Body>
      </Modal>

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

export default TrainerProfile;