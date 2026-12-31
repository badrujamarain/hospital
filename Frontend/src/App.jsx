import React, { useEffect, useLayoutEffect, useState } from "react";
import { NavLink, Routes, Route, useLocation } from "react-router-dom";
import AddPatient from "./components/AddPatient";
import UpdatePatient from "./components/UpdatePatient";
import DepartmentSummary from "./components/DepartmentSummary";
import DeletePatient from "./components/DeletePatient";
import LengthOfStay from "./components/LengthOfStay";
import TreatmentCost from "./components/TreatmentCost";
import DepartmentStatistics from "./components/DepartmentStatistics";

const themeStorageKey = "hospital-theme";

// The shared navigation covers each required React task page.
const links = [
  ["/", "Home"],
  ["/add", "Add patient"],
  ["/update", "Update patient"],
  ["/summary", "Department summary"],
  ["/delete", "Delete patient"],
  ["/stay", "Length of stay"],
  ["/cost", "Treatment cost"],
  ["/statistics", "Department statistics"],
];
// Homepage cards are shortcuts to existing features, not separate services.
const tasks = [
  [
    "/add",
    "Add patient",
    "Create a record with a unique patient ID. Please use fictional data only.",
    "+",
  ],
  [
    "/update",
    "Update patient",
    "Find a patient by ID and edit their details.",
    "✎",
  ],
  [
    "/delete",
    "Delete patient",
    "Delete one record by matching the city and patient status.",
    "×",
  ],
  [
    "/summary",
    "Department summary",
    "Check total treatment costs and the average stay for one department.",
    "∑",
  ],
  [
    "/stay",
    "Length of stay",
    "Find up to 10 patients who stayed longer than the number of days you enter.",
    <svg
      viewBox="0 0 48 48"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <circle cx="24" cy="24" r="17" />
      <path d="M24 13v12l8 5" />
    </svg>,
  ],
  [
    "/cost",
    "Treatment cost",
    "See all patients in a department if its average treatment cost exceeds your limit.",
    "£",
  ],
];

function Home() {
  return (
    <>
      <section className="home-hero">
        <div className="hero-content">
          <h2>Hospital Patient Management</h2>
          <p>Manage patient records and compare stays and treatment costs across 15 departments.</p>
          <NavLink className="hero-button" to="/add">
            <span className="hero-button-icon" aria-hidden="true">
              +
            </span>
            <span>ADD PATIENT</span>
          </NavLink>
        </div>
      </section>
      <section className="home-tasks" aria-labelledby="home-tasks-title">
        <div className="home-tasks-heading">
          <p>CN5006 coursework</p>
          <h2 id="home-tasks-title">Patient records and reports</h2>
          <span aria-hidden="true" />
        </div>
        <div className="task-grid">
          {tasks.map(([path, title, description, icon]) => (
            <NavLink className="task-card" to={path} key={path}>
              <span className="task-icon" aria-hidden="true">
                {icon}
              </span>
              <h3>{title}</h3>
              <p>{description}</p>
            </NavLink>
          ))}
        </div>
      </section>
    </>
  );
}

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return window.localStorage.getItem(themeStorageKey) === "dark";
    } catch {
      return false;
    }
  });
  const location = useLocation();

  useLayoutEffect(() => {
    const theme = darkMode ? "dark" : "light";
    document.documentElement.dataset.theme = theme;
    try {
      window.localStorage.setItem(themeStorageKey, theme);
    } catch {
      // The toggle still works when the browser blocks local storage.
    }
  }, [darkMode]);

  // Reveal content once as it enters view; leave it visible when motion is reduced.
  useEffect(() => {
    if (
      !("IntersectionObserver" in window) ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const elements = document.querySelectorAll(
      ".hero-content, .home-tasks-heading, .task-card, main > section:not(.home-hero):not(.home-tasks), .footer-links, .footer-copyright"
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
    );
    elements.forEach((element) => {
      element.classList.add("reveal-ready");
      observer.observe(element);
    });
    return () => observer.disconnect();
  }, [location.pathname]);

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <div className="brand-row">
            <a
              className="site-brand"
              href={import.meta.env.BASE_URL}
              aria-label="Hospital home, reload page"
            >
              <div className="brand-mark" aria-hidden="true">
                ✚
              </div>
              <h1>Hospital</h1>
            </a>
            <button
              className="menu-toggle"
              type="button"
              aria-label={
                menuOpen ? "Close navigation menu" : "Open navigation menu"
              }
              aria-controls="primary-navigation"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
          {/* Choosing a page also closes the mobile navigation menu. */}
          <nav
            id="primary-navigation"
            className={`site-nav${menuOpen ? " is-open" : ""}`}
            aria-label="Main navigation"
          >
            {links.map(([path, label]) => (
              <NavLink
                key={path}
                to={path}
                end={path === "/"}
                onClick={() => setMenuOpen(false)}
              >
                {label}
              </NavLink>
            ))}
            <button
              className="theme-toggle"
              type="button"
              aria-label="Dark mode"
              aria-pressed={darkMode}
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
              onClick={() => setDarkMode((enabled) => !enabled)}
            >
              {darkMode ? (
                <span aria-hidden="true">☀︎</span>
              ) : (
                <span className="theme-moon" aria-hidden="true" />
              )}
            </button>
          </nav>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/add" element={<AddPatient />} />
          <Route path="/update" element={<UpdatePatient />} />
          <Route path="/summary" element={<DepartmentSummary />} />
          <Route path="/delete" element={<DeletePatient />} />
          <Route path="/stay" element={<LengthOfStay />} />
          <Route path="/cost" element={<TreatmentCost />} />
          <Route path="/statistics" element={<DepartmentStatistics />} />
          <Route path="*" element={<p>Page not found.</p>} />
        </Routes>
      </main>
      <footer className="site-footer">
        <div className="footer-inner">
          <div className="footer-links">
            <h2>Patient management</h2>
            <NavLink to="/add">Add patient</NavLink>
            <NavLink to="/update">Update patient</NavLink>
            <NavLink to="/delete">Delete patient</NavLink>
          </div>
          <div className="footer-links">
            <h2>Reports</h2>
            <NavLink to="/summary">Department summary</NavLink>
            <NavLink to="/stay">Length of stay</NavLink>
            <NavLink to="/cost">Treatment cost</NavLink>
            <NavLink to="/statistics">Department statistics</NavLink>
          </div>
        </div>
        <p className="footer-copyright">
          Copyright @ Badrujama {new Date().getFullYear()}
        </p>
      </footer>
    </>
  );
}
