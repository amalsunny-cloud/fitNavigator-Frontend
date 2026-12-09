import React, { lazy, Suspense } from "react";
import { Col, Container, Nav, Navbar, NavDropdown, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Dumbbell,
  Users,
  Clock,
  CreditCard,
  BarChart2,
  Clipboard,
  Bell,
  Smartphone,
} from "lucide-react";

const Footer = lazy(() => import("../Components/Footer"));

const HERO_IMAGE_SRC =
  "https://images.pexels.com/photos/1954524/pexels-photo-1954524.jpeg?auto=compress&cs=tinysrgb&w=1000";

const HERO_IMAGE_SRC_SET = [
  "https://images.pexels.com/photos/1954524/pexels-photo-1954524.jpeg?auto=compress&cs=tinysrgb&w=480 480w",
  "https://images.pexels.com/photos/1954524/pexels-photo-1954524.jpeg?auto=compress&cs=tinysrgb&w=800 800w",
  "https://images.pexels.com/photos/1954524/pexels-photo-1954524.jpeg?auto=compress&cs=tinysrgb&w=1200 1200w",
].join(", ");

const FeatureCard = ({ icon: Icon, title, text, index }) => (
  <motion.div
    initial={{ opacity: 0, y: 18 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: "some" }}
    transition={{ duration: 0.35, delay: Math.min(index * 0.05, 0.3) }}
    className="h-full p-6 bg-white rounded-xl shadow-md hover:shadow-xl border border-gray-100 transition-all duration-300 flex flex-col"
  >
    <div className="flex items-center justify-center w-12 h-12 mb-4 rounded-full bg-amber-100 shrink-0">
      <Icon className="w-6 h-6 text-amber-600" aria-hidden="true" />
    </div>
    <h3 className="text-lg sm:text-xl font-bold mb-2 text-gray-900">{title}</h3>
    <p className="text-sm sm:text-base text-gray-600 leading-relaxed">{text}</p>
  </motion.div>
);

const features = [
  {
    icon: Users,
    title: "Member Management",
    text: "Add, edit, or remove member details with ease.",
  },
  {
    icon: Dumbbell,
    title: "Trainer Management",
    text: "Assign trainers to members or groups and manage their schedules.",
  },
  {
    icon: Clock,
    title: "Membership Plans",
    text: "Create and customize membership plans to suit your gym's needs.",
  },
  {
    icon: CreditCard,
    title: "Payment Management",
    text: "Record payments, generate invoices, and track overdue payments.",
  },
  {
    icon: BarChart2,
    title: "Reports and Analytics",
    text: "View detailed reports on attendance and member growth.",
  },
  {
    icon: Clipboard,
    title: "Workout Plan Management",
    text: "Design personalized workout plans for members and track their progress.",
  },
  {
    icon: Bell,
    title: "Notifications and Alerts",
    text: "Notify members of expiring memberships and upcoming sessions.",
  },
  {
    icon: Smartphone,
    title: "Responsive Design",
    text: "Access the system on both desktop and mobile devices.",
  },
];

function Home() {
  return (
    <div className="home-page min-h-screen flex flex-col">
      <Navbar expand="lg" className="bg-body-tertiary shadow-sm sticky-top">
        <Container>
          <Navbar.Brand as={Link} to="/" className="fw-bold fs-4">
            FitNavigator
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="basic-navbar-nav" />
          <Navbar.Collapse id="basic-navbar-nav">
            <Nav className="ms-auto align-items-lg-center gap-2">
              <Nav.Link href="#one" className="fw-semibold text-dark">
                Features
              </Nav.Link>
              <NavDropdown
                title={<span className="text-dark">Logins</span>}
                className="fw-semibold nav-logins-dropdown"
                id="basic-nav-dropdown"
                align="end"
              >
                <NavDropdown.Item href="/userauth?login=true">
                  User Login
                </NavDropdown.Item>
                <NavDropdown.Item href="/trainer/login">
                  Trainer Login
                </NavDropdown.Item>
                <NavDropdown.Item href="/userauth">
                  User Register
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item href="/adminauth?login=true">
                  Admin Login
                </NavDropdown.Item>
              </NavDropdown>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>

      <section className="hero-section bg-dark text-white py-4 py-md-5">
        <Container fluid="xxl">
          <Row className="align-items-center g-4 g-lg-5 px-2 px-sm-4">
            <Col xs={12} lg={6}>
              <h1 className="display-3 display-md-2 fw-bolder text-warning mb-3 lh-1">
                Fit-Navigator
              </h1>
              <p className="fs-5 fw-semibold text-light mb-3">
                "Transform Your Fitness Journey with Ease!"
              </p>

              <p className="text-light fs-6 lh-lg mb-4">
                Welcome to FitNavigator, your ultimate gym management solution!
                Our platform is designed to streamline and enhance your gym's
                operations, providing you with powerful tools to manage
                memberships, track workouts, schedule classes, and monitor
                progress. With an intuitive interface and robust features,
                FitNavigator ensures that both gym owners and members have a seamless
                and rewarding experience. Join us in revolutionizing the way you
                manage your fitness facility and help your members achieve their
                goals with ease and efficiency.
              </p>

              <div className="d-flex flex-wrap gap-3">
                <Link
                  to="/userauth"
                  className="btn btn-warning btn-lg fw-bold text-dark px-4 py-2 shadow-sm"
                >
                  Start to Explore
                </Link>
              </div>
            </Col>

            <Col xs={12} lg={6}>
              <div className="hero-media-wrapper mx-auto">
                <img
                  src={HERO_IMAGE_SRC}
                  srcSet={HERO_IMAGE_SRC_SET}
                  sizes="(max-width: 991px) 92vw, 46vw"
                  width={1200}
                  height={800}
                  loading="eager"
                  decoding="async"
                  fetchPriority="high"
                  style={{
                    width: "100%",
                    maxWidth: "800px",
                    aspectRatio: "3 / 2",
                    borderRadius: "16px",
                    display: "block",
                    marginLeft: "auto",
                    marginRight: "auto",
                    objectFit: "cover",
                    border: "4px solid #f59e0b",
                    transition: "transform 0.3s ease, box-shadow 0.3s ease",
                    filter: "brightness(0.96) contrast(1.08)",
                  }}
                  className="img-fluid shadow-lg"
                  alt="Athlete lifting weights in modern gym facility"
                />
              </div>
            </Col>
          </Row>
        </Container>
      </section>

      <section className="w-100 py-5 bg-gray-100" id="one">
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.3 }}
          className="container mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="text-center max-w-2xl mx-auto mb-10">
            <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-2">
              Our Features
            </h2>
            <p className="text-gray-600 text-sm sm:text-base">
              Everything you need to run daily gym operations and support member
              progress.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <FeatureCard key={feature.title} index={index} {...feature} />
            ))}
          </div>
        </motion.div>
      </section>

      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </div>
  );
}

export default Home;