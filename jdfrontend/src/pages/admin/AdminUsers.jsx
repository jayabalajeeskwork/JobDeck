
import { useEffect, useState } from "react";
import api from "../../services/api";
import "./AdminUsers.css";

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [accountStatus, setAccountStatus] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/users/", {
        params: {
          search,
          role,
          status: accountStatus,
        },
      });

      setUsers(response.data.users || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load users. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, role, accountStatus]);

  const updateUser = async (userId, changes) => {
    try {
      setSaving(true);
      setError("");

      const response = await api.patch(
        `/admin/users/${userId}/`,
        changes
      );

      const updatedUser = response.data.user;

      setUsers((previous) =>
        previous.map((user) =>
          user.id === userId ? updatedUser : user
        )
      );

      setSelectedUser(updatedUser);
      return true;
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update this account."
      );
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleStatusToggle = async (user) => {
    const confirmed = window.confirm(
      `Are you sure you want to ${
        user.is_active ? "deactivate" : "activate"
      } ${user.full_name || user.username}?`
    );

    if (!confirmed) return;

    await updateUser(user.id, {
      is_active: !user.is_active,
    });
  };

  const handleEditSave = async (event) => {
    event.preventDefault();

    const formData = new FormData(event.currentTarget);

    const changes = {
      full_name: formData.get("full_name"),
      email: formData.get("email"),
      phone: formData.get("phone"),
      role: formData.get("role"),
    };

    const success = await updateUser(
      selectedUser.id,
      changes
    );

    if (success) {
      setSelectedUser(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="admin-users-page">
      <div className="admin-users-heading">
        <div>
          <span className="admin-section-label">
            ADMINISTRATION
          </span>
          <h1>User Management</h1>
          <p>Manage individual and organization accounts.</p>
        </div>

        <div className="admin-users-total">
          <span>Total accounts</span>
          <strong>{users.length}</strong>
        </div>
      </div>

      {error && (
        <div className="admin-users-error">{error}</div>
      )}

      <div className="admin-users-filters">
        <input
          type="search"
          placeholder="Search name, username, email or phone..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={role}
          onChange={(event) => setRole(event.target.value)}
        >
          <option value="">All account types</option>
          <option value="individual">Individuals</option>
          <option value="organization">Organizations</option>
        </select>

        <select
          value={accountStatus}
          onChange={(event) =>
            setAccountStatus(event.target.value)
          }
        >
          <option value="">All statuses</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
          <option value="pending">Pending verification</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="admin-users-table-card">
        {loading ? (
          <div className="admin-users-message">
            Loading accounts...
          </div>
        ) : users.length === 0 ? (
          <div className="admin-users-message">
            No accounts found.
          </div>
        ) : (
          <div className="admin-users-table-scroll">
            <table className="admin-users-table">
              <thead>
                <tr>
                  <th>Account</th>
                  <th>Username</th>
                  <th>Account type</th>
                  <th>Verification</th>
                  <th>Status</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="admin-user-name">
                        <strong>
                          {user.full_name || "Unnamed user"}
                        </strong>
                        <span>{user.email || "No email"}</span>
                      </div>
                    </td>

                    <td>{user.username}</td>

                    <td>
                      <span className={`admin-role ${user.role}`}>
                        {user.role}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-verification ${user.verification_status}`}
                      >
                        {user.verification_status}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`admin-account-status ${
                          user.is_active ? "active" : "inactive"
                        }`}
                      >
                        {user.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>{formatDate(user.date_joined)}</td>

                    <td>
                      <div className="admin-user-actions">
                        <button
                          className="admin-edit-button"
                          onClick={() => setSelectedUser(user)}
                        >
                          View / Edit
                        </button>

                        <button
                          className={
                            user.is_active
                              ? "admin-deactivate-button"
                              : "admin-activate-button"
                          }
                          onClick={() => handleStatusToggle(user)}
                        >
                          {user.is_active ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedUser && (
        <div
          className="admin-user-modal-backdrop"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="admin-user-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="admin-user-modal-heading">
              <div>
                <h2>Account details</h2>
                <p>{selectedUser.username}</p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedUser(null)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleEditSave}>
              <label>Full name</label>
              <input
                name="full_name"
                defaultValue={selectedUser.full_name}
                required
              />

              <label>Email</label>
              <input
                name="email"
                type="email"
                defaultValue={selectedUser.email}
              />

              <label>Phone</label>
              <input
  name="phone"
  type="tel"
  defaultValue={selectedUser.phone}
  maxLength={10}
  pattern="[0-9]{10}"
  title="Enter exactly 10 digits"
/>

              <label>Account type</label>
              <select
                name="role"
                defaultValue={selectedUser.role}
              >
                <option value="individual">Individual</option>
                <option value="organization">Organization</option>
              </select>

              {selectedUser.organization_profile && (
                <div className="admin-organization-details">
                  <h3>Organization information</h3>
                  <p>
                    <strong>Organization:</strong>{" "}
                    {selectedUser.organization_profile.organization_name}
                  </p>
                  <p>
                    <strong>Office phone:</strong>{" "}
                    {selectedUser.organization_profile.office_phone}
                  </p>
                  <p>
                    <strong>Address:</strong>{" "}
                    {selectedUser.organization_profile.address},{" "}
                    {selectedUser.organization_profile.city},{" "}
                    {selectedUser.organization_profile.state}{" "}
                    {selectedUser.organization_profile.pincode}
                  </p>
                  <p>
                    <strong>GST registered:</strong>{" "}
                    {selectedUser.organization_profile.gst_registered
                      ? "Yes"
                      : "No"}
                  </p>
                </div>
              )}

              <div className="admin-user-modal-actions">
                <button
                  type="button"
                  className="admin-modal-cancel"
                  onClick={() => setSelectedUser(null)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-modal-save"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
