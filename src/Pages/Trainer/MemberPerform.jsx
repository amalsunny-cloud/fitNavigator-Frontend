import React, { useContext, useState, useEffect } from "react";
import PerformanceModal from "../../Components/Trainer/PerformanceModal";
import "../../Styles/MemberPerform.css";
import TrainerHeader from "../../Components/Trainer/TrainerHeader";
import { UserContext } from "../../Context/UserContext";
import axios from "axios";

const MemberPerform = () => {
  const [selectedUser, setSelectedUser] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [fetchedAssignedTrainerUser, setFetchedAssignedTrainerUser] = useState(
    []
  );
  const [userProgress, setUserProgress] = useState([]);

  const trainerId = sessionStorage.getItem("trainerId");

  const fetchAssignedUsersofTrainer = async () => {
    try {
      console.log("inside the fetchAssignedUsersofTrainer function");
      if (!trainerId) {
        console.error("Trainer ID is missing!");
        return;
      }
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/get-all-users?trainerId=${trainerId}`
      );

      console.log(
        "response after in fetchAssignedUsersofTrainer:",
        response.data.data
      );

      const users = response.data.data.map((item) => item.user);
      setFetchedAssignedTrainerUser(users);
    } catch (error) {
      console.error("Error at fetchAssignedUsersofTrainer function", error);
      setFetchedAssignedTrainerUser([]);
    }
  };

  const fetchUserProgress = async () => {
    try {
      console.log("Inside the frontend fetchUserProgress");
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/get-all-users-progress?trainerId=${trainerId}`
      );

      console.log("response after in fetchUserProgress:", response.data.data);

      setUserProgress(response.data.data);
    } catch (error) {
      console.error("Error at frontend fetchUserProgress", error);
      setUserProgress([]);
    }
  };

  useEffect(() => {
    if (trainerId) {
      fetchAssignedUsersofTrainer();
      fetchUserProgress();
    }
  }, [trainerId]);

  const handleUserClick = (user) => {
    console.log("user  i:", user);

    setSelectedUser(user);
    setShowModal(true);
  };

  return (
    <>
      <TrainerHeader />
      <div className="member-perform-container">
        <div className="user-list">
          <h2>User Performance</h2>
          <ul>
            {fetchedAssignedTrainerUser.map((user) => (
              <li
                key={user._id || user.id}
                onClick={() => handleUserClick(user)}
              >
                {user.username} -{" "}
                <span style={{ color: "goldenrod", fontWeight: "600" }}>
                  Goal{" "}
                </span>
                : {user.purpose}
              </li>
            ))}
          </ul>
        </div>

        {/* Right side - Performance chart modal */}
        {showModal && selectedUser && (
          <div className="performance-modal-container">
            <PerformanceModal
              user={selectedUser}
              progressData={userProgress}
              onClose={() => setShowModal(false)}
            />
          </div>
        )}
      </div>
    </>
  );
};

export default MemberPerform;