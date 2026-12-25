
import { useCallback, useEffect, useState } from "react";
import api from "../../services/api";
import "./AdminJobs.css";

const initialFilters = {
  search: "",
  job_type: "",
  verification_status: "",
  posted_by_role: "",
  active: "",
  expired: "",
};

const AdminJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(null);
  const [selectedJob, setSelectedJob] = useState(null);
  const [successMessage, setSuccessMessage] = useState("");

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {};

      Object.entries(filters).forEach(([key, value]) => {
        if (value !== "") {
          params[key] = value;
        }
      });

      const response = await api.get("/admin/jobs/", { params });

      setJobs(response.data.jobs || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load job postings. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleFilterChange = (event) => {
    const { name, value } = event.target;

    setFilters((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const clearFilters = () => {
    setFilters(initialFilters);
  };

  const updateJob = async (jobId, payload, successText) => {
    try {
      setActionLoading(jobId);
      setError("");
      setSuccessMessage("");

      const response = await api.patch(
        `/admin/jobs/${jobId}/`,
        payload
      );

      setSuccessMessage(
        response.data.message || successText
      );

      if (selectedJob?.id === jobId && response.data.job) {
        setSelectedJob(response.data.job);
      }

      await fetchJobs();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to update this job. Please try again."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const handleVerification = (job, verificationStatus) => {
    const action =
      verificationStatus === "verified" ? "verify" : "reject";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${job.title}"?`
    );

    if (!confirmed) return;

    updateJob(
      job.id,
      { verification_status: verificationStatus },
      `Job ${action === "verify" ? "verified" : "rejected"} successfully.`
    );
  };

  const handleActivation = (job) => {
    const nextStatus = !job.is_active;
    const action = nextStatus ? "activate" : "deactivate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} "${job.title}"?`
    );

    if (!confirmed) return;

    updateJob(
      job.id,
      { is_active: nextStatus },
      `Job ${action}d successfully.`
    );
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  const formatSalary = (job) => {
    if (job.min_salary == null && job.max_salary == null) {
      return "Not specified";
    }

    const formatAmount = (amount) =>
      Number(amount).toLocaleString("en-IN");

    if (job.min_salary != null && job.max_salary != null) {
      return `₹${formatAmount(job.min_salary)} - ₹${formatAmount(
        job.max_salary
      )}`;
    }

    if (job.min_salary != null) {
      return `From ₹${formatAmount(job.min_salary)}`;
    }

    return `Up to ₹${formatAmount(job.max_salary)}`;
  };

  const getStatusClass = (status) => {
    return `job-status job-status-${status}`;
  };

  const getJobTypeLabel = (jobType) => {
    if (!jobType) return "Not specified";

    return jobType
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const closeDetails = () => {
    setSelectedJob(null);
  };

  return (
    <div className="admin-jobs-page">
      {/* Page Heading */}
      <div className="admin-jobs-heading">
        <div>
          <span className="admin-jobs-eyebrow">
            ADMINISTRATION
          </span>

          <h1>Job Management</h1>

          <p>
            Manage, review and monitor all job postings on JobDeck.
          </p>
        </div>

        <button
          className="jobs-refresh-btn"
          onClick={fetchJobs}
          disabled={loading}
        >
          <span>↻</span>
          Refresh
        </button>
      </div>

      {/* Messages */}
      {successMessage && (
        <div className="jobs-alert jobs-alert-success">
          {successMessage}
          <button onClick={() => setSuccessMessage("")}>
            ×
          </button>
        </div>
      )}

      {error && (
        <div className="jobs-alert jobs-alert-error">
          {error}
          <button onClick={() => setError("")}>
            ×
          </button>
        </div>
      )}

      {/* Statistics */}
      <div className="jobs-statistics">
        <div className="jobs-stat-card">
          <span>Total Jobs</span>
          <strong>{jobs.length}</strong>
        </div>

        <div className="jobs-stat-card">
          <span>Pending Review</span>
          <strong>
            {jobs.filter(
              (job) => job.verification_status === "pending"
            ).length}
          </strong>
        </div>

        <div className="jobs-stat-card">
          <span>Verified</span>
          <strong>
            {jobs.filter(
              (job) => job.verification_status === "verified"
            ).length}
          </strong>
        </div>

        <div className="jobs-stat-card">
          <span>Rejected</span>
          <strong>
            {jobs.filter(
              (job) => job.verification_status === "rejected"
            ).length}
          </strong>
        </div>
      </div>

      {/* Filters */}
      <div className="jobs-filter-panel">
        <div className="jobs-filter-heading">
          <div>
            <h3>All Job Postings</h3>
            <p>Search and filter job advertisements.</p>
          </div>

          <button
            className="jobs-clear-btn"
            onClick={clearFilters}
          >
            Clear Filters
          </button>
        </div>

        <div className="jobs-filter-grid">
          <input
            type="text"
            name="search"
            placeholder="Search title, company, skills or location..."
            value={filters.search}
            onChange={handleFilterChange}
          />

          <select
            name="job_type"
            value={filters.job_type}
            onChange={handleFilterChange}
          >
            <option value="">All Job Types</option>
            <option value="full-time">Full Time</option>
            <option value="part-time">Part Time</option>
            <option value="freelance">Freelance</option>
            <option value="contract">Contract</option>
            <option value="internship">Internship</option>
          </select>

          <select
            name="verification_status"
            value={filters.verification_status}
            onChange={handleFilterChange}
          >
            <option value="">All Verification Status</option>
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
          </select>

          <select
            name="posted_by_role"
            value={filters.posted_by_role}
            onChange={handleFilterChange}
          >
            <option value="">All Posted By</option>
            <option value="individual">Individual</option>
            <option value="organization">Organization</option>
          </select>

          <select
            name="active"
            value={filters.active}
            onChange={handleFilterChange}
          >
            <option value="">All Account Status</option>
            <option value="true">Active</option>
            <option value="false">Inactive</option>
          </select>

          <select
            name="expired"
            value={filters.expired}
            onChange={handleFilterChange}
          >
            <option value="">All Deadline Status</option>
            <option value="false">Not Expired</option>
            <option value="true">Expired</option>
          </select>
        </div>
      </div>

      {/* Job List */}
      <div className="jobs-table-panel">
        <div className="jobs-table-top">
          <h3>Job Listings</h3>
          <span>{jobs.length} results</span>
        </div>

        {loading ? (
          <div className="jobs-state">
            <div className="jobs-loader"></div>
            <p>Loading job postings...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div className="jobs-state">
            <div className="jobs-empty-icon">▤</div>
            <h3>No Jobs Found</h3>
            <p>
              Job postings will appear here when users start posting jobs.
            </p>
          </div>
        ) : (
          <div className="jobs-table-wrapper">
            <table className="jobs-table">
              <thead>
                <tr>
                  <th>JOB DETAILS</th>
                  <th>POSTED BY</th>
                  <th>JOB TYPE</th>
                  <th>DEADLINE</th>
                  <th>VERIFICATION</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td>
                      <div className="jobs-title-cell">
                        <strong>{job.title}</strong>
                        <span>
                          {job.city}, {job.state}
                        </span>
                        <small>
                          {job.categories?.join(", ") || "No category"}
                        </small>
                      </div>
                    </td>

                    <td>
                      <div className="jobs-poster-cell">
                        <strong>
                          {job.posted_by_name ||
                            job.posted_by_username}
                        </strong>
                        <span>
                          {job.posted_by_role === "organization"
                            ? "Organization"
                            : "Individual"}
                        </span>
                      </div>
                    </td>

                    <td>{getJobTypeLabel(job.job_type)}</td>

                    <td>
                      <div className="jobs-deadline-cell">
                        {formatDate(job.deadline)}
                        {job.is_expired && (
                          <small className="jobs-expired-label">
                            Expired
                          </small>
                        )}
                      </div>
                    </td>

                    <td>
                      <span
                        className={getStatusClass(
                          job.verification_status
                        )}
                      >
                        {job.verification_status}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`job-status ${
                          job.is_active
                            ? "job-status-active"
                            : "job-status-inactive"
                        }`}
                      >
                        {job.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="jobs-actions">
                        <button
                          className="jobs-action-view"
                          onClick={() => setSelectedJob(job)}
                        >
                          View
                        </button>

                        {job.verification_status !== "verified" && (
                          <button
                            className="jobs-action-verify"
                            disabled={actionLoading === job.id}
                            onClick={() =>
                              handleVerification(job, "verified")
                            }
                          >
                            Verify
                          </button>
                        )}

                        {job.verification_status !== "rejected" && (
                          <button
                            className="jobs-action-reject"
                            disabled={actionLoading === job.id}
                            onClick={() =>
                              handleVerification(job, "rejected")
                            }
                          >
                            Reject
                          </button>
                        )}

                        <button
                          className="jobs-action-toggle"
                          disabled={actionLoading === job.id}
                          onClick={() => handleActivation(job)}
                        >
                          {actionLoading === job.id
                            ? "..."
                            : job.is_active
                              ? "Deactivate"
                              : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Mobile Job Cards */}
            <div className="jobs-mobile-list">
              {jobs.map((job) => (
                <div className="jobs-mobile-card" key={job.id}>
                  <div className="jobs-mobile-card-heading">
                    <div>
                      <h3>{job.title}</h3>
                      <p>
                        {job.city}, {job.state}
                      </p>
                    </div>

                    <span className={getStatusClass(job.verification_status)}>
                      {job.verification_status}
                    </span>
                  </div>

                  <div className="jobs-mobile-info">
                    <span>
                      <strong>Posted by:</strong>{" "}
                      {job.posted_by_name || job.posted_by_username}
                    </span>

                    <span>
                      <strong>Type:</strong>{" "}
                      {getJobTypeLabel(job.job_type)}
                    </span>

                    <span>
                      <strong>Deadline:</strong>{" "}
                      {formatDate(job.deadline)}
                    </span>

                    <span>
                      <strong>Status:</strong>{" "}
                      {job.is_active ? "Active" : "Inactive"}
                    </span>
                  </div>

                  <div className="jobs-mobile-actions">
                    <button
                      className="jobs-action-view"
                      onClick={() => setSelectedJob(job)}
                    >
                      View Details
                    </button>

                    {job.verification_status !== "verified" && (
                      <button
                        className="jobs-action-verify"
                        disabled={actionLoading === job.id}
                        onClick={() =>
                          handleVerification(job, "verified")
                        }
                      >
                        Verify
                      </button>
                    )}

                    {job.verification_status !== "rejected" && (
                      <button
                        className="jobs-action-reject"
                        disabled={actionLoading === job.id}
                        onClick={() =>
                          handleVerification(job, "rejected")
                        }
                      >
                        Reject
                      </button>
                    )}

                    <button
                      className="jobs-action-toggle"
                      disabled={actionLoading === job.id}
                      onClick={() => handleActivation(job)}
                    >
                      {job.is_active ? "Deactivate" : "Activate"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Job Details Modal */}
      {selectedJob && (
        <div
          className="jobs-modal-overlay"
          onClick={closeDetails}
        >
          <div
            className="jobs-details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="jobs-modal-header">
              <div>
                <span>JOB INFORMATION</span>
                <h2>{selectedJob.title}</h2>
              </div>

              <button
                className="jobs-modal-close"
                onClick={closeDetails}
              >
                ×
              </button>
            </div>

            <div className="jobs-modal-content">
              <div className="jobs-detail-grid">
                <div>
                  <label>Posted By</label>
                  <strong>
                    {selectedJob.posted_by_name ||
                      selectedJob.posted_by_username}
                  </strong>
                </div>

                <div>
                  <label>Account Type</label>
                  <strong>{selectedJob.posted_by_role}</strong>
                </div>

                <div>
                  <label>Job Type</label>
                  <strong>
                    {getJobTypeLabel(selectedJob.job_type)}
                  </strong>
                </div>

                <div>
                  <label>Categories</label>
                  <strong>
                    {selectedJob.categories?.join(", ") || "Not specified"}
                  </strong>
                </div>

                <div>
                  <label>Experience</label>
                  <strong>
                    {selectedJob.experience || "Not specified"}
                  </strong>
                </div>

                <div>
                  <label>Salary</label>
                  <strong>{formatSalary(selectedJob)}</strong>
                </div>

                <div>
                  <label>Vacancies</label>
                  <strong>
                    {selectedJob.vacancies ?? "Not specified"}
                  </strong>
                </div>

                <div>
                  <label>Deadline</label>
                  <strong>{formatDate(selectedJob.deadline)}</strong>
                </div>

                <div>
                  <label>Location</label>
                  <strong>
                    {selectedJob.location}, {selectedJob.city},{" "}
                    {selectedJob.state} - {selectedJob.pincode}
                  </strong>
                </div>

                <div>
                  <label>HR Contact</label>
                  <strong>
                    {selectedJob.hr_name || "Not specified"}
                  </strong>
                </div>

                <div>
                  <label>HR Email</label>
                  <strong>
                    {selectedJob.hr_email || "Not specified"}
                  </strong>
                </div>

                <div>
                  <label>HR Phone</label>
                  <strong>
                    {selectedJob.hr_phone || "Not specified"}
                  </strong>
                </div>
              </div>

              <div className="jobs-detail-section">
                <label>Description</label>
                <p>
                  {selectedJob.description || "No description provided."}
                </p>
              </div>

              <div className="jobs-detail-section">
                <label>Required Skills</label>
                <p>{selectedJob.skills || "Not specified"}</p>
              </div>

              <div className="jobs-detail-links">
                {selectedJob.website && (
                  <a
                    href={selectedJob.website}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Company Website
                  </a>
                )}

                {selectedJob.location_url && (
                  <a
                    href={selectedJob.location_url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View Location
                  </a>
                )}
              </div>
            </div>

            <div className="jobs-modal-footer">
              <button
                className="jobs-clear-btn"
                onClick={closeDetails}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminJobs;
