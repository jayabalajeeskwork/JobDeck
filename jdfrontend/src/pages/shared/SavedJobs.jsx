
import { useCallback, useEffect, useState } from "react";
import api from "../../services/api";
import "./SavedJobs.css";

function formatDate(value) {
  if (!value) return "Not specified";

  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function SavedJobs({ role }) {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [removingIds, setRemovingIds] = useState([]);
  const [error, setError] = useState("");
  const [selectedJob, setSelectedJob] = useState(null);

  const loadSavedJobs = useCallback(async (refresh = false) => {
    try {
      if (refresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const response = await api.get("/jobs/saved/");
      setJobs(response.data.jobs || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load saved jobs. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadSavedJobs();
  }, [loadSavedJobs]);

  const handleRemove = async (job) => {
    if (removingIds.includes(job.id)) return;

    setRemovingIds((previous) => [...previous, job.id]);

    try {
      await api.delete(`/jobs/saved/${job.id}/`);

      setJobs((previous) =>
        previous.filter((item) => item.id !== job.id)
      );

      setSelectedJob((previous) =>
        previous?.id === job.id ? null : previous
      );
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to remove this saved job."
      );
    } finally {
      setRemovingIds((previous) =>
        previous.filter((id) => id !== job.id)
      );
    }
  };

  const getEmployerName = (job) =>
    job.posted_by_name || job.posted_by_username || "Employer";

  const getLocation = (job) =>
    [job.city, job.state].filter(Boolean).join(", ") ||
    job.location ||
    "Location not specified";

  const getCategories = (job) => {
    if (job.category_names?.length) return job.category_names;

    return (job.categories || []).map((category) =>
      typeof category === "object"
        ? category.name
        : `Category ${category}`
    );
  };

  return (
    <div className="saved-jobs-page">
      <div className="saved-jobs-heading">
        <div>
          <span className="saved-eyebrow">
            {role === "organization"
              ? "ORGANIZATION WORKSPACE"
              : "INDIVIDUAL WORKSPACE"}
          </span>

          <h1>Saved Jobs</h1>
          <p>Keep track of opportunities you are interested in.</p>
        </div>

        <button
          type="button"
          className="saved-refresh-button"
          onClick={() => loadSavedJobs(true)}
          disabled={loading || refreshing}
        >
          {refreshing ? "Refreshing..." : "↻ Refresh"}
        </button>
      </div>

      <div className="saved-summary">
        <div>
          <span>Total Saved Jobs</span>
          <strong>{jobs.length}</strong>
        </div>

        <p>Your saved opportunities are available whenever you log in.</p>
      </div>

      <section className="saved-list-section">
        <div className="saved-list-heading">
          <div>
            <h2>Your Saved Opportunities</h2>
            <p>{jobs.length} saved jobs</p>
          </div>
        </div>

        {loading ? (
          <div className="saved-state">
            <div className="saved-loader" />
            <p>Loading your saved jobs...</p>
          </div>
        ) : error ? (
          <div className="saved-state saved-error">
            <h3>Unable to load saved jobs</h3>
            <p>{error}</p>
            <button onClick={() => loadSavedJobs(true)}>
              Try again
            </button>
          </div>
        ) : jobs.length === 0 ? (
          <div className="saved-state saved-empty">
            <div className="saved-empty-icon">♡</div>
            <h3>No saved jobs yet</h3>
            <p>
              Visit Browse Jobs and select Save Job to keep
              opportunities here.
            </p>
          </div>
        ) : (
          <div className="saved-job-grid">
            {jobs.map((job) => (
              <article className="saved-job-card" key={job.id}>
                <div className="saved-card-top">
                  <div className="saved-company-avatar">
                    {getEmployerName(job).charAt(0).toUpperCase()}
                  </div>

                  <span
                    className={`saved-status ${
                      job.verification_status === "verified"
                        ? "is-verified"
                        : "is-pending"
                    }`}
                  >
                    {job.verification_status === "verified"
                      ? "Verified"
                      : "Pending verification"}
                  </span>
                </div>

                <h3>{job.title}</h3>
                <p className="saved-company-name">
                  {getEmployerName(job)}
                </p>

                <div className="saved-job-meta">
                  <span>⌖ {getLocation(job)}</span>
                  <span>
                    ◷ {job.job_type
                      ? job.job_type.replace("-", " ")
                      : "Job type not specified"}
                  </span>
                  <span>
                    ▤ {job.experience || "Experience not specified"}
                  </span>
                </div>

                <div className="saved-category-list">
                  {getCategories(job).map((name, index) => (
                    <span key={`${name}-${index}`}>{name}</span>
                  ))}
                </div>

                <div className="saved-card-footer">
                  <div>
                    <small>Application deadline</small>
                    <strong>{formatDate(job.deadline)}</strong>
                  </div>

                  <div className="saved-card-actions">
                    <button
                      type="button"
                      className="saved-view-button"
                      onClick={() => setSelectedJob(job)}
                    >
                      View Details
                    </button>

                    <button
                      type="button"
                      className="saved-remove-button"
                      onClick={() => handleRemove(job)}
                      disabled={removingIds.includes(job.id)}
                    >
                      {removingIds.includes(job.id)
                        ? "Removing..."
                        : "♥ Remove"}
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {selectedJob && (
        <div
          className="saved-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedJob(null);
            }
          }}
        >
          <section
            className="saved-job-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="saved-modal-title"
          >
            <div className="saved-modal-header">
              <div>
                <span className="saved-eyebrow">SAVED JOB DETAILS</span>
                <h2 id="saved-modal-title">{selectedJob.title}</h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                aria-label="Close details"
              >
                ×
              </button>
            </div>

            <div className="saved-modal-content">
              <p>{getEmployerName(selectedJob)}</p>
              <p>{getLocation(selectedJob)}</p>

              <h3>Job Description</h3>
              <p>{selectedJob.description || "No description provided."}</p>

              <h3>Required Skills</h3>
              <p>{selectedJob.skills || "Skills not specified."}</p>

              <h3>Job Information</h3>
              <div className="saved-detail-grid">
                <div>
                  <small>Deadline</small>
                  <strong>{formatDate(selectedJob.deadline)}</strong>
                </div>
                <div>
                  <small>Job Type</small>
                  <strong>{selectedJob.job_type || "Not specified"}</strong>
                </div>
                <div>
                  <small>Minimum Salary</small>
                  <strong>{selectedJob.min_salary ?? "Not specified"}</strong>
                </div>
                <div>
                  <small>Maximum Salary</small>
                  <strong>{selectedJob.max_salary ?? "Not specified"}</strong>
                </div>
                <div>
                  <small>HR Email</small>
                  <strong>{selectedJob.hr_email || "Not provided"}</strong>
                </div>
                <div>
                  <small>HR Phone</small>
                  <strong>{selectedJob.hr_phone || "Not provided"}</strong>
                </div>
              </div>
            </div>

            <div className="saved-modal-footer">
              <button
                type="button"
                className="saved-remove-button"
                onClick={() => handleRemove(selectedJob)}
                disabled={removingIds.includes(selectedJob.id)}
              >
                {removingIds.includes(selectedJob.id)
                  ? "Removing..."
                  : "♥ Remove from Saved"}
              </button>

              <button
                type="button"
                onClick={() => setSelectedJob(null)}
              >
                Close
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default SavedJobs;
