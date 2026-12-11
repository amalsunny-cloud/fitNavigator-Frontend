import React, { useState, useEffect } from "react";
import {
  BarChart,
  Bar as RechartsBar,
  LineChart,
  Line as RechartsLine,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Bar,
  Line,
  Cell,
  ResponsiveContainer,
} from "recharts";
import "../../Styles/AdminDashboard.css";
import { Link } from "react-router-dom";
import axios from "axios";
import AdminProfile from "../../Components/Admin/AdminProfile";
import moment from "moment";

import {
  Send,
  Bell,
  User,
  Settings,
  BarChart2,
  DollarSign,
  Users,
  Activity,
} from "lucide-react";
import MemberAttendanceDashboard from "../../Components/Admin/MemberAttendanceDashboard";
import TrainerEngagement from "../../Components/Admin/TrainerEngagement";
import RevenueAnalytics from "../../Components/Admin/RevenueAnalytics";
import AdminChangePassword from "../../Components/Admin/AdminChangePassword";
import { Lock, Check, X } from "lucide-react";

const AdminDashboard = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const handleShowModal = () => setShowModal(true);
  const handleCloseModal = () => setShowModal(false);

  const [admin, setAdmin] = useState([]);
  const [fetchedUsersNumber, setFetchedUsersNumber] = useState([]);
  const [fetchedTrainersNumber, setFetchedTrainersNumber] = useState([]);
  const [noPlanUser, setNoPlanUser] = useState([]);
  const [noPlanUserNumber, setNoPlanUserNumber] = useState([]);
  const [attendanceDataForChart, setAttendanceDataForChart] = useState([]);
  const [TrainerAttendanceDataForChart, setTrainerAttendanceDataForChart] =
    useState([]);
  const [amountChart, setAmountChart] = useState([]);
  const [monthlyChart, setMonthlyChart] = useState([]);

  const [totalRevenueValue, setTotalRevenueValue] = useState(0);

  const adminId = sessionStorage.getItem("adminId");
  console.log("adminId is:", adminId);

  const [showPasswordModal, setShowPasswordModal] = useState(false);

  const gradientColors = [
    { id: "color1", start: "#2c786c", end: "#a6d5c1" },
    { id: "color2", start: "#4f98ca", end: "#a0c4ff" },
    { id: "color3", start: "#a83279", end: "#ff758c" },
    { id: "color4", start: "#ff9800", end: "#ffcc80" },
  ];

  const fetchAllUsers = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/admin-fetch-All-users`
      );
      console.log("response after fetching:", response.data);

      const numVariable = response.data.length;
      console.log("response numVariable:", numVariable);

      setFetchedUsersNumber(numVariable);
    } catch (error) {
      console.error("Error at frontend fetchUsers function");
      setFetchedUsersNumber();
    }
  };

  const fetchAllTrainers = async () => {
    try {
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/admin-fetch-All-trainers`
      );
      console.log("response after fetchAllTrainers:", response.data);

      const numVariable2 = response.data.length;
      console.log("response numVariable:", numVariable2);

      setFetchedTrainersNumber(numVariable2);
    } catch (error) {
      console.error("Error at frontend fetchUsers function");
      setFetchedTrainersNumber();
    }
  };

  const fetchNoPlanUsers = async () => {
    try {
      console.log("Inside the fetchNoPlanUsers frontend");
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/admin-fetchNoPlanUsers`
      );

      console.log("response is:", response.data);
      const numOfNoPlanUser = response.data.length;
      console.log("numOfNoPlanUser is:", numOfNoPlanUser);

      setNoPlanUserNumber(numOfNoPlanUser);
      setNoPlanUser(response.data);
    } catch (error) {
      console.error("Error at frontend fetchNoPlanUsers");
    }
  };

  useEffect(() => {
    fetchNoPlanUsers();
  }, []);

  useEffect(() => {
    fetchAllUsers();
    fetchAllTrainers();
    getTotalRevenue();
    fetchAllUsersAttendances();
    fetchAllTrainersAttendances();
  }, []);

  const fetchAllUsersAttendances = async () => {
    try {
      console.log("Inside the fetchAllUsersAttendances function");
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/admin-fetchAllUsersAttendance`
      );

      console.log("response fetchAllUsersAttendances:", response.data);

      let Present = 0;
      let Absent = 0;

      response.data.forEach((entry) => {
        if (entry.status === "Present") {
          Present += 1;
        } else if (entry.status === "Absent") {
          Absent += 1;
        }
      });

      const calculatedPresent = Present;
      const calculatedAbsent = Absent;
      const total = calculatedPresent + calculatedAbsent;

      console.log("Total:", total);
      console.log("Total calculatedPresent:", calculatedPresent);
      console.log("Total calculatedAbsent:", calculatedAbsent);

      setAttendanceDataForChart([
        { name: "Present", count: Present, fill: "#4CAF50" },
        { name: "Absent", count: Absent, fill: "#F44336" },
      ]);
    } catch (error) {
      console.error("error at the frontend fetchAllUsersAttendances");
    }
  };

  const fetchAllTrainersAttendances = async () => {
    try {
      console.log("Inside the fetchAllTrainersAttendances function");
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/admin-fetchAllTrainersAttendance`
      );

      console.log("response fetchAllTrainersAttendances:", response.data);

      let Present = 0;
      let Absent = 0;

      response.data.forEach((entry) => {
        if (entry.status === "Present") {
          Present += 1;
        } else if (entry.status === "Absent") {
          Absent += 1;
        }
      });

      const calculatedPresent = Present;
      const calculatedAbsent = Absent;
      const total = calculatedPresent + calculatedAbsent;

      console.log("Total:", total);
      console.log("Total calculatedPresent:", calculatedPresent);
      console.log("Total calculatedAbsent:", calculatedAbsent);

      setTrainerAttendanceDataForChart([
        { name: "Present", count: Present, fill: "#4CAF50" },
        { name: "Absent", count: Absent, fill: "#F44336" },
      ]);
    } catch (error) {
      console.error("Error at frontend fetchAllTrainersAttendances");
    }
  };

  const getTotalRevenue = async () => {
    try {
      console.log("Inside the getTotalRevenue function");
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/admin-fetch-TotalRevenue`
      );

      console.log("response after the getTotalRevenue:", response.data);
      setTotalRevenueValue(response.data);
    } catch (error) {
      console.error("Error at the frontend getTotalRevenue");
    }
  };

  const revenueForChart = async () => {
    try {
      console.log("inside the revenueForChart function");
      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/admin-fetch-revenueForChart`
      );

      console.log("response in revenueForChart is:", response.data);

      const dailyGrouped = response.data.reduce((acc, entry) => {
        const formattedDate = entry.paymentDate.split("T")[0];
        acc[formattedDate] = (acc[formattedDate] || 0) + entry.amount;
        return acc;
      }, {});

      const formattedDailyData = Object.keys(dailyGrouped)
        .map((date) => ({
          date,
          amount: dailyGrouped[date],
        }))
        .sort((a, b) => new Date(a.date) - new Date(b.date));

      const monthlyGrouped = response.data.reduce((acc, entry) => {
        const month = moment(entry.paymentDate).format("YYYY-MM");
        acc[month] = (acc[month] || 0) + entry.amount;
        return acc;
      }, {});

      const formattedMonthlyData = Object.keys(monthlyGrouped)
        .map((month) => ({
          date: `${month}-01`,
          amount: monthlyGrouped[month],
        }))
        .sort((a, b) => new Date(a.date) - new Date(b.date));

      setAmountChart(formattedDailyData);
      setMonthlyChart(formattedMonthlyData);
    } catch (error) {
      console.error("Error at the frontend revenueForChart", error);
    }
  };

  const fetchAdminData = async () => {
    try {
      console.log("inside the fetchAdminData frontend");
      console.log("adminId iss:", adminId);
      if (!adminId) {
        console.error("Admin ID not found in sessionStorage");
        return;
      }

      const response = await axios.get(
        `${import.meta.env.VITE_API_URL}/fetch-admindata/${adminId}`
      );
      console.log("response after fetchAdminData", response.data);
      setAdmin(response.data);
    } catch (error) {
      console.error("Error at fetchAdminData frontend");
      setAdmin("");
    }
  };

  useEffect(() => {
    fetchAdminData();
    revenueForChart();
  }, []);

  console.log("attendanceDataForChart:", attendanceDataForChart);

  const revenueData = [
    { month: "Jan", value: 5000 },
    { month: "Feb", value: 4000 },
    { month: "Mar", value: 6000 },
    { month: "Apr", value: 7000 },
    { month: "May", value: 8000 },
    { month: "Jun", value: 7500 },
    { month: "Jul", value: 9000 },
  ];

  const stats = [
    {
      title: "Total Members",
      value: fetchedUsersNumber,
      icon: <Users size={24} />,
      gradient: "linear-gradient(135deg, #6366f1 0%, #a855f7 100%)",
    },
    {
      title: "Active Trainers",
      value: fetchedTrainersNumber,
      icon: <Activity size={24} />,
      gradient: "linear-gradient(135deg, #3b82f6 0%, #60a5fa 100%)",
    },
    {
      title: "Monthly Revenue",
      value: totalRevenueValue,
      icon: <DollarSign size={24} />,
      gradient: "linear-gradient(135deg, #10b981 0%, #34d399 100%)",
    },
    {
      title: "Pending Payments",
      value: noPlanUserNumber,
      icon: <Bell size={24} />,
      gradient: "linear-gradient(135deg, #f59e0b 0%, #fbbf24 100%)",
    },
  ];

  const linkStyle = {
    textDecoration: "none",
    color: "#155724",
    fontWeight: "bold",
    fontSize: "1rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: "10px",
  };

  return (
    <>
      <div
        className="hamburger-menu"
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        role="button"
        tabIndex={0}
        aria-label="Toggle navigation menu"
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

      <div
        className={`sidebar-overlay ${isMenuOpen ? "active" : ""}`}
        onClick={() => setIsMenuOpen(false)}
      ></div>

      {/* Sidebar */}
      <div className={`glassmorphic-sidebar ${isMenuOpen ? "open" : ""}`}>
        <button
          type="button"
          className="admin-profile-button hover-scale"
          onClick={() => {
            setIsMenuOpen(false);
            handleShowModal();
          }}
        >
          <User size={18} />
          <span>Admin Profile</span>
        </button>

        <div className="navigation-links">
          <Link
            to="/trackpendingpayment"
            style={linkStyle}
            className="hover-scale"
            onClick={() => setIsMenuOpen(false)}
          >
            <BarChart2 size={20} />
            <span>Payment Analytics</span>
          </Link>
          <Link
            to="/sendmessages"
            style={linkStyle}
            className="hover-scale"
            onClick={() => setIsMenuOpen(false)}
          >
            <Send size={20} />
            <span>Communications</span>
          </Link>
          <Link
            to="/manageattendance"
            style={linkStyle}
            className="hover-scale"
            onClick={() => setIsMenuOpen(false)}
          >
            <Activity size={20} />
            <span>Attendance</span>
          </Link>
          <Link
            to="/admin/members"
            style={linkStyle}
            className="hover-scale"
            onClick={() => setIsMenuOpen(false)}
          >
            <Users size={20} />
            <span>Member Hub</span>
          </Link>
          <Link
            to="/payment-management"
            style={linkStyle}
            className="hover-scale"
            onClick={() => setIsMenuOpen(false)}
          >
            <DollarSign size={20} />
            <span>Billing Center</span>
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
            <Lock size={20} />
            <span>Change Password</span>
          </Link>
        </div>
      </div>

      <AdminChangePassword
        show={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
      />

      <div className="dashboard-header-admin">
        <h1 className="neon-title">Admin Command Center</h1>
        <p className="dashboard-subtitle">Welcome back, {admin.username} 👋</p>
      </div>

      <div className="admin-dashboard-container">
        {/* Stats Cards */}
        <div className="metrics-grid-admin">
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
          {console.log("attendanceDataForChart 587:", attendanceDataForChart)}

          <MemberAttendanceDashboard
            attendanceDataForChart={attendanceDataForChart}
          />

          <TrainerEngagement
            TrainerAttendanceDataForChart={TrainerAttendanceDataForChart}
          />

          <RevenueAnalytics
            amountChart={amountChart}
            monthlyChart={monthlyChart}
          />
        </div>

        <AdminProfile showModal={showModal} handleClose={handleCloseModal} />
      </div>
    </>
  );
};

export default AdminDashboard;