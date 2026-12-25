
import { useEffect, useState } from "react";
import api from "../../services/api";
import "./AdminOrganizations.css";

function AdminOrganizations() {
  const [organizations, setOrganizations] = useState([]);
  const [search, setSearch] = useState("");
  const [verification, setVerification] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState(null);
  const [saving, setSaving] = useState(false);

  const fetchOrganizations = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/admin/organizations/", {
        params: { search, verification },
      });

      setOrganizations(response.data.organizations || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load organizations."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrganizations();
  }, [search, verification]);

  const updateVerification = async (organization, newStatus) => {
    const remarks = window.prompt(
      `Enter verification remarks for ${organization.organization_profile?.organization_name || organization.full_name}:`,
      organization.organization_profile?.verification_remarks || ""
    );

    if (remarks === null) return;

    try {
      setSaving(true);
      setError("");

      const response = await api.patch(
        `/admin/organizations/${organization.id}/`,
        {
          verification_status: newStatus,
          verification_remarks: remarks,
        }
      );

      const updated = response.data.organization;

      setOrganizations((previous) =>
        previous.map((item) =>
          item.id === updated.id ? updated : item
        )
      );

      if (selected?.id === updated.id) {
        setSelected(updated);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to update organization verification."
      );
    } finally {
      setSaving(false);
    }
  };

  const getOrganizationName = (organization) =>
    organization.organization_profile?.organization_name ||
    organization.full_name ||
    "Unnamed organization";

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="admin-organizations-page">
      <div className="admin-organizations-heading">
        <div>
          <span>ADMINISTRATION</span>
          <h1>Organization Management</h1>
          <p>Review and manage registered organizations.</p>
        </div>

        <div className="organization-total">
          <small>Total organizations</small>
          <strong>{organizations.length}</strong>
        </div>
      </div>

      {error && <div className="organization-error">{error}</div>}

      <div className="organization-filters">
        <input
          type="search"
          placeholder="Search organization, username or email..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={verification}
          onChange={(event) => setVerification(event.target.value)}
        >
          <option value="">All verification statuses</option>
          <option value="pending">Pending</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <div className="organization-table-card">
        {loading ? (
          <div className="organization-message">Loading organizations...</div>
        ) : organizations.length === 0 ? (
          <div className="organization-message">
            No organizations found.
          </div>
        ) : (
          <div className="organization-table-scroll">
            <table className="organization-table">
              <thead>
                <tr>
                  <th>Organization</th>
                  <th>Username</th>
                  <th>Owner</th>
                  <th>Office phone</th>
                  <th>Verification</th>
                  <th>Registered</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {organizations.map((organization) => {
                  const profile = organization.organization_profile || {};

                  return (
                    <tr key={organization.id}>
                      <td>
                        <strong>{getOrganizationName(organization)}</strong>
                        <small>{profile.organization_email || organization.email}</small>
                      </td>

                      <td>{organization.username}</td>
                      <td>{profile.owner_name || organization.full_name}</td>
                      <td>{profile.office_phone || organization.phone}</td>

                      <td>
                        <span className={`organization-status ${organization.verification_status}`}>
                          {organization.verification_status}
                        </span>
                      </td>

                      <td>{formatDate(organization.date_joined)}</td>

                      <td>
                        <div className="organization-actions">
                          <button
                            className="organization-view"
                            onClick={() => setSelected(organization)}
                          >
                            View
                          </button>

                          {organization.verification_status !== "verified" && (
                            <button
                              disabled={saving}
                              className="organization-verify"
                              onClick={() => updateVerification(organization, "verified")}
                            >
                              Verify
                            </button>
                          )}

                          {organization.verification_status !== "rejected" && (
                            <button
                              disabled={saving}
                              className="organization-reject"
                              onClick={() => updateVerification(organization, "rejected")}
                            >
                              Reject
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <div
          className="organization-modal-backdrop"
          onClick={() => setSelected(null)}
        >
          <div
            className="organization-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="organization-modal-heading">
              <div>
                <h2>{getOrganizationName(selected)}</h2>
                <p>Organization account details</p>
              </div>
              <button onClick={() => setSelected(null)}>×</button>
            </div>

            <div className="organization-detail-grid">
              <div><small>Username</small><strong>{selected.username}</strong></div>
              <div><small>Owner name</small><strong>{selected.organization_profile?.owner_name || "—"}</strong></div>
              <div><small>Owner email</small><strong>{selected.organization_profile?.owner_email || "—"}</strong></div>
              <div><small>Organization email</small><strong>{selected.organization_profile?.organization_email || "—"}</strong></div>
              <div><small>Office phone</small><strong>{selected.organization_profile?.office_phone || "—"}</strong></div>
              <div><small>GST registered</small><strong>{selected.organization_profile?.gst_registered ? "Yes" : "No"}</strong></div>
              <div><small>GST number</small><strong>{selected.organization_profile?.gst_number || "Not provided"}</strong></div>
              <div><small>Verification</small><strong>{selected.verification_status}</strong></div>
            </div>

            <div className="organization-address">
              <small>Office address</small>
              <p>
                {[
                  selected.organization_profile?.address,
                  selected.organization_profile?.city,
                  selected.organization_profile?.state,
                  selected.organization_profile?.pincode,
                ].filter(Boolean).join(", ") || "No address provided"}
              </p>
            </div>

            <div className="organization-address">
              <small>Admin verification remarks</small>
              <p>
                {selected.organization_profile?.verification_remarks || "No remarks"}
              </p>
            </div>

            <div className="organization-modal-actions">
              <button onClick={() => setSelected(null)}>Close</button>

              {selected.verification_status !== "verified" && (
                <button
                  disabled={saving}
                  className="organization-verify"
                  onClick={() => updateVerification(selected, "verified")}
                >
                  Verify organization
                </button>
              )}

              {selected.verification_status !== "rejected" && (
                <button
                  disabled={saving}
                  className="organization-reject"
                  onClick={() => updateVerification(selected, "rejected")}
                >
                  Reject organization
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminOrganizations;
