
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../services/api";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const [statistics, setStatistics] = useState({
    total_users: 0,
    individuals: 0,
    organizations: 0,
    total_jobs: 0,
    pending_verification: 0,
    verified_organizations: 0,
    rejected_organizations: 0,
    active_users: 0,
    inactive_users: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(
          "/admin/dashboard/summary/"
        );

        setStatistics(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load dashboard statistics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  const statCards = [
    {
      label: "Total Users",
      value: statistics.total_users,
      description: "Registered individual and organization accounts",
      icon: "♙",
    },
    {
      label: "Organizations",
      value: statistics.organizations,
      description: "Registered companies",
      icon: "▣",
    },
    {
      label: "Total Jobs",
      value: statistics.total_jobs,
      description: "All job postings",
      icon: "▤",
    },
    {
      label: "Pending Verification",
      value: statistics.pending_verification,
      description: "Organizations awaiting review",
      icon: "◷",
    },
  ];

  return (
    <div className="admin-dashboard">

      <section className="admin-welcome">
        <div>
          <span className="admin-eyebrow">
            ADMINISTRATION
          </span>

          <h2>Welcome to JobDeck Admin</h2>

          <p>
            Manage users, organizations, job postings and
            platform activity.
          </p>
        </div>

        <div className="admin-welcome-mark">JD</div>
      </section>

      {error && (
        <div className="admin-dashboard-error">
          {error}
        </div>
      )}

      <section className="admin-stats-grid">
        {statCards.map((item) => (
          <article
            className="admin-stat-card"
            key={item.label}
          >
            <div className="admin-stat-top">
              <span>{item.label}</span>

              <div className="admin-stat-icon">
                {item.icon}
              </div>
            </div>

            <h3>
              {loading ? "..." : item.value}
            </h3>

            <p>{item.description}</p>
          </article>
        ))}
      </section>

      <section className="admin-content-grid">

        <article className="admin-panel admin-quick-panel">
          <div className="admin-panel-heading">
            <div>
              <h3>Platform Management</h3>
              <p>Manage your JobDeck platform</p>
            </div>
          </div>

          <div className="admin-quick-grid">

            <Link
              to="/admin/users"
              className="admin-quick-item"
            >
              <span>♙</span>
              <strong>User Management</strong>
              <small>Manage all user accounts</small>
            </Link>

            <Link
              to="/admin/organizations"
              className="admin-quick-item"
            >
              <span>▣</span>
              <strong>Organizations</strong>
              <small>Review registered companies</small>
            </Link>

            <Link
              to="/admin/jobs"
              className="admin-quick-item"
            >
              <span>▤</span>
              <strong>Job Management</strong>
              <small>Review job advertisements</small>
            </Link>

            <Link
              to="/admin/verification"
              className="admin-quick-item"
            >
              <span>✓</span>
              <strong>Verification</strong>
              <small>Review pending submissions</small>
            </Link>

          </div>
        </article>

        <article className="admin-panel admin-status-panel">
          <h3>Platform Status</h3>
          <p>JobDeck administration workspace</p>

          <div className="admin-status-row">
            <span>Account</span>
            <strong>Administrator</strong>
          </div>

          <div className="admin-status-row">
            <span>Active Accounts</span>
            <strong>
              {loading ? "..." : statistics.active_users}
            </strong>
          </div>

          <div className="admin-status-row">
            <span>Inactive Accounts</span>
            <strong>
              {loading ? "..." : statistics.inactive_users}
            </strong>
          </div>

          <div className="admin-status-row">
            <span>Verified Organizations</span>
            <strong>
              {loading
                ? "..."
                : statistics.verified_organizations}
            </strong>
          </div>
        </article>

      </section>

      <div className="admin-dashboard-footer">
        JobDeck Administration · Discover opportunities.
        Connect careers.
      </div>

    </div>
  );
};

export default AdminDashboard;
