
import { useAuth } from "../context/AuthContext";
import "./Header.css";

const Header = ({ onMenuClick, title = "Overview" }) => {
  const { user, logout } = useAuth();

  return (
    <header className="app-header">
      <div className="header-left">
        <button
          className="header-menu-button"
          onClick={onMenuClick}
          aria-label="Open navigation"
        >
          ☰
        </button>

        <div>
          <h1>{title}</h1>
          <p>Welcome back to JobDeck</p>
        </div>
      </div>

      <div className="header-right">
        <div className="header-user">
          <div className="header-avatar">
            {(user?.full_name || "A").charAt(0).toUpperCase()}
          </div>

          <div className="header-user-info">
            <strong>{user?.full_name || user?.username}</strong>
            <span>Administrator</span>
          </div>
        </div>

        <button
          className="header-logout"
          onClick={logout}
        >
          Logout
        </button>
      </div>
    </header>
  );
};

export default Header;
