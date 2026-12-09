import React from "react";
import {
  MDBFooter,
  MDBContainer,
  MDBRow,
  MDBCol,
  MDBIcon,
} from "mdb-react-ui-kit";

function Footer() {
  const socialLinks = [
    { name: "Facebook", icon: "facebook-f", href: "#!" },
    { name: "Twitter", icon: "twitter", href: "#!" },
    { name: "Google", icon: "google", href: "#!" },
    { name: "Instagram", icon: "instagram", href: "#!" },
    { name: "LinkedIn", icon: "linkedin", href: "#!" },
    { name: "GitHub", icon: "github", href: "#!" },
  ];

  return (
    <MDBFooter
      bgColor="dark"
      className="text-center text-lg-start text-light border-top border-warning border-opacity-25 mt-auto"
    >
      {/* Social Links Bar */}
      <section className="d-flex flex-column flex-lg-row justify-content-center justify-content-lg-between align-items-center px-3 px-md-5 py-3 border-bottom border-secondary border-opacity-25 gap-3">
        <div className="text-center text-lg-start">
          <span className="fw-semibold text-light small sm:text-base">
            Get connected with us on social networks:
          </span>
        </div>

        <div className="d-flex flex-wrap justify-content-center gap-3 gap-md-4">
          {socialLinks.map(({ name, icon, href }) => (
            <a
              key={name}
              href={href}
              aria-label={name}
              className="text-light text-decoration-none transition-colors"
              style={{ transition: "color 0.2s ease, transform 0.2s ease" }}
              onMouseEnter={(e) => {
                e.currentTarget.style.color = "#f59e0b";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.color = "";
              }}
            >
              <MDBIcon fab icon={icon} size="lg" />
            </a>
          ))}
        </div>
      </section>

      {/* Main Footer Columns */}
      <section className="py-4 py-md-5">
        <MDBContainer className="text-center text-md-start">
          <MDBRow className="g-4 align-items-start">
            <MDBCol xs={12} md={5} lg={4}>
              <h6 className="text-uppercase fw-bold mb-3 text-warning d-flex align-items-center justify-content-center justify-content-md-start gap-2">
                <MDBIcon fas icon="dumbbell" />
                <span>Fit-Navigator</span>
              </h6>
              <p className="text-light small lh-lg mb-0">
                Streamline gym memberships, trainer schedules, workout plans,
                and member progress from one unified platform built for modern
                fitness facilities.
              </p>
            </MDBCol>

            <MDBCol xs={12} sm={6} md={3} lg={3} className="ms-lg-auto">
              <h6 className="text-uppercase fw-bold mb-3 text-warning">
                Categories
              </h6>
              <ul className="list-unstyled mb-0 d-flex flex-column gap-2 small">
                <li>
                  <a
                    href="#one"
                    className="text-light text-decoration-none"
                  >
                    Weight Loss
                  </a>
                </li>
                <li>
                  <a
                    href="#one"
                    className="text-light text-decoration-none"
                  >
                    Muscle Building
                  </a>
                </li>
                <li>
                  <a
                    href="#one"
                    className="text-light text-decoration-none"
                  >
                    Endurance
                  </a>
                </li>
              </ul>
            </MDBCol>

            <MDBCol xs={12} sm={6} md={4} lg={4}>
              <h6 className="text-uppercase fw-bold mb-3 text-warning">
                Contact
              </h6>
              <ul className="list-unstyled mb-0 d-flex flex-column gap-2 small text-light">
                <li className="d-flex align-items-center justify-content-center justify-content-md-start gap-2">
                  <MDBIcon fas icon="home" className="text-warning" />
                  <span>Kerala, India</span>
                </li>
                <li className="d-flex align-items-center justify-content-center justify-content-md-start gap-2">
                  <MDBIcon fas icon="envelope" className="text-warning" />
                  <a
                    href="mailto:fitnavigator@2025.com"
                    className="text-light text-decoration-none text-break"
                  >
                    fitnavigator@2025.com
                  </a>
                </li>
                <li className="d-flex align-items-center justify-content-center justify-content-md-start gap-2">
                  <MDBIcon fas icon="phone" className="text-warning" />
                  <a
                    href="tel:+9123456788"
                    className="text-light text-decoration-none"
                  >
                    +91 234 567 88
                  </a>
                </li>
              </ul>
            </MDBCol>
          </MDBRow>
        </MDBContainer>
      </section>

      {/* Bottom Copyright Bar */}
      <div
        className="text-center py-3 px-3 small text-light"
        style={{ backgroundColor: "rgba(0, 0, 0, 0.35)" }}
      >
        © 2026 Copyright:{" "}
        <a
          className="text-warning fw-semibold text-decoration-none"
          href="/"
        >
          fitnavigator.com
        </a>
      </div>
    </MDBFooter>
  );
}

export default Footer;