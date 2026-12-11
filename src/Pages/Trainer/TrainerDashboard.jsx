import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar as RechartsBar,
  Bar,
  LineChart,
  Line as RechartsLine,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Link } from "react-router-dom";

import {
  Activity,
  Calendar,
  Users,
  MessageSquare,
  Award,
  Bell,
} from "lucide-react";

import { Lock, Check, X } from "lucide-react";

import "../../Styles/TrainerDashboard.css";
import TrainerHeader from "../../Components/Trainer/TrainerHeader";
import TrainerProfile from "../../Components/Trainer/TrainerProfile";
import axios from "axios";
import ClassAttendanceChart from "../../Components/Trainer/ClassAttendanceChart";
import MemberProgressChart from "../../Components/Trainer/MemberProgressChart";
import DonutChartSingle from "../../Components/Trainer/DonutChartSingle";
import TrainerChangePassword from "../../Components/Trainer/TrainerChangePassword";

const TrainerDashboard = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const handleShowModal = () => setShowModal(true);
  const handleCloseModal = () => setShowModal(false);

  const [trainer, setTrainer] = useState([]);
  const [bmiDashboardPercentage, setBmiDashboardPercentage] = useState(0);
  const [muscleProgressDashboard, setMuscleProgressDashboard] = useState(0);
  const [enduranceDashboardPercentage, setEnduranceDashboardPercentage] =
    useState(0);

  const [userAttendanceTrainerDashboard, setUserAttendanceTrainerDashboard] =
    useState([]);
  const [
    totalUserAttendanceTrainerDashboard,
    setTotalUserAttendanceTrainerDashboard,
  ] = useState(0);

  const [retrievingBmiChart, setRetrievingBmiChart] = useState([]);
  const [classScheduleCount, setClassScheduleCount] = useState(0);
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const [
    countNotificationTrainerDashboard,
    setCountNotificationTrainerDashboard,
  ] = useState(0);
  const [
    countAdminMessageTrainerDashboard,
    setCountAdminMessageTrainerDashboard,
  ] = useState(0);
  const [totalMessagesCount, setTotalMessagesCount] = useState(0);

  const trainerId = sessionStorage.getItem("trainerId");
  console.log("trainerId is:", trainerId);

  const fetchTrainerData = async () => {
    try {
      if (!trainerId) {
        console.error("Trainer ID not found in sessionStorage");
        return;
      }

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/fetch-trainerdata/${trainerId}`
      );
      setTrainer(response.data);
    } catch (error) {
      console.error("Error at fetchTrainerData frontend");
      setTrainer("");
    }
  };

  useEffect(() => {
    fetchTrainerData();
    fetchTodaysClassSchedulingsTrainerDashboard();
  }, []);

  const classAttendanceData = [
    { month: "Jan", value: 85 },
    { month: "Feb", value: 82 },
    { month: "Mar", value: 88 },
    { month: "Apr", value: 90 },
    { month: "May", value: 86 },
    { month: "Jun", value: 89 },
    { month: "Jul", value: 87 },
  ];

  const memberProgressData = [
    { month: "Jan", value: 75 },
    { month: "Feb", value: 78 },
    { month: "Mar", value: 80 },
    { month: "Apr", value: 82 },
    { month: "May", value: 85 },
    { month: "Jun", value: 88 },
    { month: "Jul", value: 90 },
  ];

  const [numUser, setNumUser] = useState(0);

  const stats = [
    {
      title: "Assigned Members",
      value: numUser,
      icon: <Users size={24} />,
      gradient: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
    },
    {
      title: "Today's Classes",
      value: classScheduleCount || "Nil",
      icon: <Calendar size={24} />,
      gradient: "linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)",
    },
    {
      title: "Avg Attendance",
      value: `${totalUserAttendanceTrainerDashboard}%` || "Nil",
      icon: <Activity size={24} />,
      gradient: "linear-gradient(135deg, #10b981 0%, #34d399 100%)",
    },
    {
      title: "Notifications",
      value: totalMessagesCount,
      icon: <Bell size={24} />,
      gradient: "linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)",
    },
  ];


  const linkStyle = {
    textDecoration: "none",
    color: "#e2e8f0",
    fontWeight: "bold",
    fontSize: "1rem",
  };

  const fetchNotificationsToTrainerDashboard = async () => {
    try {
      console.log("Inside the notificationsToTrainerDashboard");
      const response = await axios.get(
        `${
          import.meta.env.VITE_API_URL
        }/fetchNotificationsToTrainerDashboard/${trainerId}`
      );
      console.log(
        "After the response of notificationTrainer:",
        response.data.count
      );

      setCountNotificationTrainerDashboard(response.data.count);
    } catch (error) {
      console.error("Error at the frontend notificationsToTrainerDashboard");
      toast.error("Error fetching notifications");
    }
  };

  const fetchAdminMessageForTrainerDashboard = async () => {
    try {
      console.log("Inside the fetchAdminMessageForTrainerDashboard");
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/fetchAdminMessageForTrainerDashboard`
      );
      console.log("After the response of admin messages:", response.data.count);

      setCountAdminMessageTrainerDashboard(response.data.count);
    } catch (error) {
      console.error(
        "Error at the frontend fetchAdminMessageForTrainerDashboard"
      );
      toast.error("Error fetching admin messages");
    }
  };

  useEffect(() => {
    setTotalMessagesCount(
      countNotificationTrainerDashboard + countAdminMessageTrainerDashboard
    );
  }, [countNotificationTrainerDashboard, countAdminMessageTrainerDashboard]);

  const fetchTodaysClassSchedulingsTrainerDashboard = async () => {
    try {
      console.log("Inside the fetchTodaysClassSchedulingsTrainerDashboard");
      const response = await axios.get(
        `${
          import.meta.env.VITE_API_URL
        }/fetchTodaysClassSchedulingsTrainerDashboard/${trainerId}`
      );
      console.log("response.data iss:", response.data);
      const ScheduleCount = response.data.length;
      console.log("ScheduleCount:", ScheduleCount);

      setClassScheduleCount(ScheduleCount);
    } catch (error) {
      console.error("Error at the fetchTodaysClassSchedulingsTrainerDashboard");
    }
  };

  const getuserattendance = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/getuserattendance/${trainerId}`
      );
      console.log("response after getuserattendance:", response.data.data);

      const totalCount = response.data.data.length;

      const presentCount = response.data.data.filter(
        (entry) => entry.status === "Present"
      ).length;
      console.log("presentCount :", presentCount);

      const percentagePresent = (presentCount / totalCount) * 100;
      console.log("percentagePresent:", percentagePresent);

      const formattedPercentagePresent = percentagePresent.toFixed(2);
      console.log("formattedPercentagePresent:", formattedPercentagePresent);

      setTotalUserAttendanceTrainerDashboard(formattedPercentagePresent);
      setUserAttendanceTrainerDashboard(response.data);
    } catch (error) {
      console.error("Error at getuserattendance function");
    }
  };

  const fetchTrainersUsers = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/get-all-users/${trainerId}`
      );
      const count = response.data.data.length;
      setNumUser(count);
    } catch (error) {
      console.error("Error at fetchTrainersUsers function");
    }
  };

  useEffect(() => {
    fetchTrainersUsers();
    fetchAllUsersProgressOfTrainer();
    getuserattendance();
    fetchNotificationsToTrainerDashboard();
    fetchAdminMessageForTrainerDashboard();
  }, []);

  const fetchAllUsersProgressOfTrainer = async () => {
    try {
      const response = await axios.get(
        `${
          import.meta.env.VITE_API_URL
        }/fetchTrainer-all-user-progress/${trainerId}`
      );

      const sortedProgress = response.data.sort((a, b) => {
        const [dayA, monthA, yearA] = a.date.split("/");
        const [dayB, monthB, yearB] = b.date.split("/");

        const dateA = new Date(`${yearA}-${monthA}-${dayA}`);
        const dateB = new Date(`${yearB}-${monthB}-${dayB}`);

        return dateB - dateA;
      });

      const latestTwoProgress = sortedProgress.slice(
        0,
        Math.min(2, sortedProgress.length)
      );

      const fitnessGoalAccessed = latestTwoProgress[0].fitnessGoal;

      if (fitnessGoalAccessed === "Weight Loss") {
        const latestProgressData = latestTwoProgress.map(
          (entry) => entry.progressData
        );

        const retrievingBmi = latestProgressData.map((data) =>
          parseFloat(data.bmi)
        );

        setRetrievingBmiChart(retrievingBmi);

        const idealBmi = 21.75;
        const differencesBmi = retrievingBmi[0] - retrievingBmi[1];
        const initialBmi = retrievingBmi[1];
        const latestBmi = retrievingBmi[0];

        if (latestBmi < initialBmi) {
          console.log("Progress: User has lost weight (BMI is decreasing)");
        } else if (latestBmi > initialBmi) {
          console.log("Progress: User has gained weight (BMI is increasing)");
        } else {
          console.log("Progress: No change in BMI");
        }

        const progressPercentages =
          ((initialBmi - latestBmi) / (initialBmi - idealBmi)) * 100;
        const progressPercentage = progressPercentages.toFixed(2);

        setBmiDashboardPercentage(progressPercentage);
      } else if (fitnessGoalAccessed === "Muscle Building") {
        const latestProgressData = response.data.map(
          (data) => data.progressData
        );
        console.log("latestProgressData:", latestProgressData);

        const latest = latestProgressData[0];
        const previous = latestProgressData[1];

        const measurementKeys = ["chest", "legs", "arms", "waist", "shoulders"];

        const progressComparison = measurementKeys.map((key) => {
          const latestValue = latest[key] || 0;
          const previousValue = previous[key] || 0;
          const difference = latestValue - previousValue;

          const progressPercentage = (
            (difference / previousValue) *
            100
          ).toFixed(2);

          return {
            measurement: key,
            progressPercentage: `${progressPercentage}%`,
          };
        });

        const totalProgressPercentages = progressComparison
          .map((item) => parseFloat(item.progressPercentage))
          .reduce((sum, value) => sum + value, 0);

        const totalProgressPercentage = totalProgressPercentages.toFixed(2);

        setMuscleProgressDashboard(totalProgressPercentage);
      } else if (fitnessGoalAccessed === "Endurance") {
        const latestProgressData = latestTwoProgress.map(
          (entry) => entry.progressData
        );

        const maxReps = latestProgressData.map((data) =>
          parseInt(data.maxReps)
        );

        const improvement = ((maxReps[0] - maxReps[1]) / maxReps[1]) * 100;

        setEnduranceDashboardPercentage(improvement.toFixed(2));
      }
    } catch (error) {
      console.error("Error at the frontend fetchAllUsersProgressOfTrainer");
    }
  };

  return (
    <>
      {/* Hamburger Menu Icon */}
      <div
        className="hamburger-menu"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        role="button"
        tabIndex={0}
        aria-label="Toggle sidebar menu"
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            setIsMenuOpen(!isMenuOpen);
          }
        }}
      >
        <div className="menu-bar"></div>
        <div className="menu-bar"></div>
        <div className="menu-bar"></div>
      </div>

      {/* Overlay */}
      <div
        className={`sidebar-overlay ${isMenuOpen ? "active" : ""}`}
        onClick={() => setIsMenuOpen(false)}
      ></div>

      {/* Sidebar */}
      <div
        className={`glassmorphic-sidebar-trainer ${isMenuOpen ? "open" : ""}`}
      >
        <button
          type="button"
          className="trainer-profile-button hover-scale"
          onClick={() => {
            setIsMenuOpen(false);
            handleShowModal();
          }}
        >
          <Users size={18} className="shrink-0" />
          <span>Trainer Profile</span>
        </button>

        <div className="navigation-links">
          <Link
            to="/trainer/trainingschedules"
            className="hover-scale"
            onClick={() => setIsMenuOpen(false)}
          >
            <Calendar size={20} className="shrink-0" />
            <span>Schedule Manager</span>
          </Link>
          <Link
            to="/trainer/markuserattendance"
            className="hover-scale"
            onClick={() => setIsMenuOpen(false)}
          >
            <Activity size={20} className="shrink-0" />
            <span>Attendance Tracker</span>
          </Link>
          <Link
            to="/trainer/memberperform"
            className="hover-scale"
            onClick={() => setIsMenuOpen(false)}
          >
            <Award size={20} className="shrink-0" />
            <span>Performance Hub</span>
          </Link>
          <Link
            to="/trainer/workoutdiet"
            className="hover-scale"
            onClick={() => setIsMenuOpen(false)}
          >
            <Activity size={20} className="shrink-0" />
            <span>Fitness Programs</span>
          </Link>
          <Link
            to="/trainer/messages"
            className="hover-scale"
            onClick={() => setIsMenuOpen(false)}
          >
            <MessageSquare size={20} className="shrink-0" />
            <span>Communications</span>
          </Link>

          <Link
            to="#"
            onClick={(e) => {
              e.preventDefault();
              setIsMenuOpen(false);
              setShowPasswordModal(true);
            }}
            style={linkStyle}
            className="hover-scale"
          >
            <Lock size={20} className="shrink-0" />
            <span>Change Password</span>
          </Link>
        </div>
      </div>

      <TrainerChangePassword
        show={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
      />

      <div className="trainer-dashboard-container">
        {/* Header */}
        <div className="dashboard-header-trainer">
          <h1 className="neon-title">Training Command Center</h1>
          <p className="dashboard-subtitle">
            Welcome back, {trainer.username} 👋
          </p>
        </div>

        {/* Stats Cards */}
        <div className="metrics-grid">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="metric-card"
              style={{ background: stat.gradient }}
            >
              <div className="metric-icon">{stat.icon}</div>
              <h3 className="metric-title">{stat.title}</h3>
              <p className="metric-value">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Charts Grid */}
        <div className="analytics-grid">
          {/* Class Attendance Chart */}
          <div className="glassmorphic-card">
            <h3 className="chart-title">Class Attendance Analytics</h3>
            <div className="chart-container">
              <ClassAttendanceChart
                attendanceData={userAttendanceTrainerDashboard}
              />
            </div>
          </div>

          {/* Specialization Metrics */}
          <div className="glassmorphic-card">
            <h3 className="chart-title">Specialization Performance</h3>
            <div className="specialization-metrics">
              {trainer?.specialization === "Weight Loss Coach" && (
                <div className="metric-box">
                  <h4>BMI Improvement</h4>
                  <DonutChartSingle
                    memberProgressPercentage={bmiDashboardPercentage}
                  />
                  <p className="metric-description">
                    {bmiDashboardPercentage}% Progress
                  </p>
                </div>
              )}

              {trainer?.specialization === "Muscle Building Coach" && (
                <div className="metric-box">
                  <h4>Muscle Growth</h4>
                  <DonutChartSingle
                    memberProgressPercentage={muscleProgressDashboard}
                  />
                  <p className="metric-description">
                    {muscleProgressDashboard}% Overall Gain
                  </p>
                </div>
              )}

              {trainer?.specialization === "Endurance Coach" && (
                <div className="metric-box">
                  <h4 style={{ color: "green", paddingBottom: "10px" }}>
                    Endurance Boost
                  </h4>
                  <DonutChartSingle
                    memberProgressPercentage={enduranceDashboardPercentage}
                  />
                  <p className="metric-description">
                    {enduranceDashboardPercentage}% Progress
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Member Progress Chart */}
          <div className="glassmorphic-card">
            <h3 className="chart-title">Member Progress Overview</h3>
            <div className="chart-container">
              <MemberProgressChart memberProgress={retrievingBmiChart} />
            </div>
          </div>
        </div>

        <TrainerProfile showModal={showModal} handleClose={handleCloseModal} />
      </div>
    </>
  );
};

export default TrainerDashboard;