
import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../services/api";
import "./MyJobs.css";

const MyJobs = ({ role = "individual" }) => {
  const navigate = useNavigate();
  const isOrganization = role === "organization";

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  const fetchJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/jobs/my/");
      setJobs(response.data.jobs || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your job postings."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleEdit = (job) => {
    navigate(`/${role}/jobs/${job.id}/edit`);
  };

  const handleDelete = async (job) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${job.title}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(job.id);
      setError("");

      await api.delete(`/jobs/my/${job.id}/`);

      setJobs((previous) =>
        previous.filter((item) => item.id !== job.id)
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to delete this job."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      "en-IN",
      {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }
    );
  };

  const getStatusClass = (status) => {
    if (status === "verified") return "my-jobs-status-verified";
    if (status === "rejected") return "my-jobs-status-rejected";
    return "my-jobs-status-pending";
  };

  const getJobStatus = (job) => {
    if (job.is_expired) return "Expired";
    if (!job.is_active) return "Inactive";

    return job.verification_status || "pending";
  };

  return (
    <div className="my-jobs-page">
      <div className="my-jobs-heading">
        <div>
          <span className="my-jobs-eyebrow">
            {isOrganization
              ? "ORGANIZATION WORKSPACE"
              : "INDIVIDUAL WORKSPACE"}
          </span>

          <h1>My Job Postings</h1>

          <p>Manage the jobs you have posted on JobDeck.</p>
        </div>

        <button
          className="my-jobs-create-button"
          onClick={() =>
            navigate(
              isOrganization
                ? "/organization/jobs/create"
                : "/individual/jobs/create"
            )
          }
        >
          + Post a Job
        </button>
      </div>

      <div className="my-jobs-summary">
        <div className="my-jobs-summary-card">
          <span>Total Postings</span>
          <strong>{jobs.length}</strong>
        </div>

        <div className="my-jobs-summary-card">
          <span>Verified</span>
          <strong>
            {jobs.filter(
              (job) => job.verification_status === "verified"
            ).length}
          </strong>
        </div>

        <div className="my-jobs-summary-card">
          <span>Pending</span>
          <strong>
            {jobs.filter(
              (job) => job.verification_status === "pending"
            ).length}
          </strong>
        </div>

        <div className="my-jobs-summary-card">
          <span>Expired</span>
          <strong>{jobs.filter((job) => job.is_expired).length}</strong>
        </div>
      </div>

      {error && (
        <div className="my-jobs-error">
          {error}
        </div>
      )}

      <div className="my-jobs-content">
        <div className="my-jobs-content-heading">
          <h2>Your Postings</h2>

          <button
            className="my-jobs-refresh-button"
            onClick={fetchJobs}
            disabled={loading}
          >
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="my-jobs-empty">
            Loading your job postings...
          </div>
        ) : jobs.length === 0 ? (
          <div className="my-jobs-empty">
            <div className="my-jobs-empty-icon">▤</div>
            <h3>No jobs posted yet</h3>
            <p>
              Your job postings will appear here after you create one.
            </p>

            <button
              className="my-jobs-create-button"
              onClick={() =>
                navigate(
                  isOrganization
                    ? "/organization/jobs/create"
                    : "/individual/jobs/create"
                )
              }
            >
              Post Your First Job
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Table */}
            <div className="my-jobs-desktop-table">
              <table>
                <thead>
                  <tr>
                    <th>Job Title</th>
                    <th>Categories</th>
                    <th>Location</th>
                    <th>Deadline</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {jobs.map((job) => (
                    <tr key={job.id}>
                      <td>
                        <strong>{job.title}</strong>
                        <small>
                          {job.job_type || "Job type not specified"}
                        </small>
                      </td>

                      <td>
                        {(job.category_names || []).join(", ") || "—"}
                      </td>

                      <td>
                        {job.city}, {job.state}
                      </td>

                      <td>{formatDate(job.deadline)}</td>

                      <td>
                        <span
                          className={`my-jobs-status ${getStatusClass(
                            job.verification_status
                          )}`}
                        >
                          {getJobStatus(job)}
                        </span>
                      </td>

                      <td>
                        <div className="my-jobs-actions">
                          <button
                            className="my-jobs-edit-button"
                            onClick={() => handleEdit(job)}
                          >
                            Edit
                          </button>

                          <button
                            className="my-jobs-delete-button"
                            onClick={() => handleDelete(job)}
                            disabled={deletingId === job.id}
                          >
                            {deletingId === job.id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards */}
            <div className="my-jobs-mobile-list">
              {jobs.map((job) => (
                <article className="my-jobs-mobile-card" key={job.id}>
                  <div className="my-jobs-mobile-card-top">
                    <div>
                      <h3>{job.title}</h3>
                      <span>
                        {job.job_type || "Job type not specified"}
                      </span>
                    </div>

                    <span
                      className={`my-jobs-status ${getStatusClass(
                        job.verification_status
                      )}`}
                    >
                      {getJobStatus(job)}
                    </span>
                  </div>

                  <p>
                    <strong>Categories:</strong>{" "}
                    {(job.category_names || []).join(", ") || "—"}
                  </p>

                  <p>
                    <strong>Location:</strong> {job.city}, {job.state}
                  </p>

                  <p>
                    <strong>Deadline:</strong> {formatDate(job.deadline)}
                  </p>

                  <div className="my-jobs-actions">
                    <button
                      className="my-jobs-edit-button"
                      onClick={() => handleEdit(job)}
                    >
                      Edit Job
                    </button>

                    <button
                      className="my-jobs-delete-button"
                      onClick={() => handleDelete(job)}
                      disabled={deletingId === job.id}
                    >
                      {deletingId === job.id
                        ? "Deleting..."
                        : "Delete Job"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default MyJobs;
