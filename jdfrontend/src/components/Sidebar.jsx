
import { NavLink } from "react-router-dom";
import "./Sidebar.css";

const adminMenu = [
  { label: "Overview", path: "/admin", icon: "⌂" },
  { label: "User Management", path: "/admin/users", icon: "♙" },
  { label: "Organizations", path: "/admin/organizations", icon: "▣" },
  { label: "Job Management", path: "/admin/jobs", icon: "▤" },
  { label: "Verification", path: "/admin/verification", icon: "✓" },
  { label: "Categories", path: "/admin/categories", icon: "▦" },
  { label: "Settings", path: "/admin/settings", icon: "⚙" },
];

const Sidebar = ({ open, onClose, role = "admin" }) => {
  const menus = role === "admin" ? adminMenu : [];

  return (
    <>
      {open && (
        <div
          className="sidebar-backdrop"
          onClick={onClose}
        />
      )}

      <aside className={`app-sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="sidebar-brand">
          <div className="sidebar-logo">JD</div>

          <div className="sidebar-brand-text">
            <h2>JobDeck</h2>
            <span>{role} workspace</span>
          </div>

          <button
            className="sidebar-close"
            onClick={onClose}
            aria-label="Close navigation"
          >
            ×
          </button>
        </div>

        <div className="sidebar-section-label">
          WORKSPACE
        </div>

        <nav className="sidebar-nav">
          {menus.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/admin"}
              onClick={onClose}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "active" : ""}`
              }
            >
              <span className="sidebar-icon">{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-footer-logo">JD</div>
          <div>
            <strong>JobDeck</strong>
            <span>Discover opportunities.</span>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
