
import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";
import "./RoleLayout.css";

const navigation = {
  individual: [
    { label: "Overview", path: "/individual", icon: "⌂" },
    { label: "Browse Jobs", path: "/individual/browse-jobs", icon: "▤" },
    { label: "My Job Postings", path: "/individual/jobs", icon: "▣" },
    { label: "Saved Jobs", path: "/individual/saved-jobs", icon: "♡" },
    { label: "Resume Analyzer", path: "/individual/resume-analyzer", icon: "▧" },
    { label: "Career Analyzer", path: "/individual/career-analyzer", icon: "✧" },
    { label: "My Profile", path: "/individual/profile", icon: "♙" },
  ],
  organization: [
    { label: "Overview", path: "/organization", icon: "⌂" },
    { label: "Post a Job", path: "/organization/jobs/create", icon: "+" },
    { label: "My Job Postings", path: "/organization/jobs", icon: "▣" },
    { label: "Browse Jobs", path: "/organization/browse-jobs", icon: "▤" },
    { label: "Saved Jobs", path: "/organization/saved-jobs", icon: "♡" },
    { label: "Organization Profile", path: "/organization/profile", icon: "▦" },
    { label: "Account Settings", path: "/organization/settings", icon: "⚙" },
  ],
};

const pageTitles = {
  "/individual": "Individual Overview",
  "/individual/jobs": "My Job Postings",
  "/individual/jobs/create": "Post a Job",
  "/organization": "Organization Overview",
  "/organization/jobs": "My Job Postings",
  "/organization/jobs/create": "Post a Job",
};

const RoleLayout = ({ role }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = navigation[role] || [];
  const title = pageTitles[location.pathname] || "JobDeck Workspace";

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className="role-layout">
      {drawerOpen && (
        <button
          type="button"
          className="role-sidebar-backdrop"
          aria-label="Close navigation"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      <aside
        className={`role-sidebar ${
          drawerOpen ? "role-sidebar-open" : ""
        }`}
      >
        <div className="role-sidebar-brand">
          <div className="role-sidebar-logo">JD</div>
          <div>
            <strong>JobDeck</strong>
            <span>
              {role === "organization"
                ? "Organization workspace"
                : "Individual workspace"}
            </span>
          </div>
        </div>

        <div className="role-sidebar-section-label">WORKSPACE</div>

        <nav className="role-sidebar-nav">
          {menuItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === `/${role}`}
              className={({ isActive }) =>
                `role-sidebar-link ${isActive ? "active" : ""}`
              }
              onClick={() => setDrawerOpen(false)}
            >
              <span className="role-sidebar-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="role-sidebar-bottom">
          <div className="role-sidebar-user">
            <div className="role-sidebar-avatar">
              {(user?.full_name || user?.username || "U")
                .charAt(0)
                .toUpperCase()}
            </div>
            <div className="role-sidebar-user-info">
              <strong>{user?.full_name || user?.username || "User"}</strong>
              <span>{role === "organization" ? "Organization" : "Individual"}</span>
            </div>
          </div>

          <button
            type="button"
            className="role-sidebar-logout"
            onClick={handleLogout}
          >
            ↪ Sign Out
          </button>
        </div>
      </aside>

      <div className="role-main">
        <header className="role-header">
          <button
            type="button"
            className="role-mobile-menu"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation"
          >
            ☰
          </button>

          <div className="role-header-title">
            <h1>{title}</h1>
            <span>Discover opportunities. Connect careers.</span>
          </div>

          <div className="role-header-account">
            {user?.full_name || user?.username || "Account"}
          </div>
        </header>

        <main className="role-page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default RoleLayout;
