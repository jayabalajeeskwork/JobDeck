
import { useCallback, useEffect, useState } from "react";
import api from "../../services/api";
import "./BrowseJobs.css";

const initialFilters = {
  search: "",
  category: "",
  job_type: "",
  experience: "",
  location: "",
  verification: "",
  sort: "newest",
};

function formatDate(value) {
  if (!value) return "Not specified";

  return new Date(`${value}T00:00:00`).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getEmployerName(job) {
  return (
    job.posted_by_name ||
    job.posted_by_username ||
    "Employer"
  );
}

function BrowseJobs({ role }) {
  const [jobs, setJobs] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(initialFilters);
  const [selectedJob, setSelectedJob] = useState(null);

  const [savedJobIds, setSavedJobIds] = useState([]);
  const [savingJobIds, setSavingJobIds] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      const response = await api.get("/jobs/categories/active/");
      setCategories(response.data.categories || []);
    } catch (err) {
      console.error("Unable to load categories:", err);
    }
  }, []);

  const loadSavedJobs = useCallback(async () => {
    try {
      const response = await api.get("/jobs/saved/");

      const ids = (response.data.jobs || []).map(
        (job) => job.id
      );

      setSavedJobIds(ids);
    } catch (err) {
      console.error("Unable to load saved jobs:", err);
    }
  }, []);

  const loadJobs = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      const params = Object.fromEntries(
        Object.entries(filters).filter(
          ([key, value]) =>
            value !== "" &&
            !(key === "sort" && value === "newest")
        )
      );

      const response = await api.get("/jobs/browse/", { params });

      setJobs(response.data.jobs || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load jobs. Please try again."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [filters]);

  useEffect(() => {
    loadCategories();
    loadSavedJobs();
  }, [loadCategories, loadSavedJobs]);

  useEffect(() => {
    const timer = setTimeout(() => {
      loadJobs();
    }, 300);

    return () => clearTimeout(timer);
  }, [loadJobs]);

  const updateFilter = (field, value) => {
    setFilters((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const clearFilters = () => {
    setFilters(initialFilters);
  };

  const handleToggleSaved = async (job) => {
    if (savingJobIds.includes(job.id)) return;

    const isSaved = savedJobIds.includes(job.id);

    setSavingJobIds((previous) => [...previous, job.id]);

    try {
      if (isSaved) {
        await api.delete(`/jobs/saved/${job.id}/`);

        setSavedJobIds((previous) =>
          previous.filter((id) => id !== job.id)
        );
      } else {
        await api.post(`/jobs/saved/${job.id}/`);

        setSavedJobIds((previous) =>
          previous.includes(job.id)
            ? previous
            : [...previous, job.id]
        );
      }
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Unable to update saved jobs. Please try again."
      );
    } finally {
      setSavingJobIds((previous) =>
        previous.filter((id) => id !== job.id)
      );
    }
  };

  const getCategories = (job) => {
    if (job.category_names?.length) {
      return job.category_names;
    }

    return (job.categories || []).map((category) =>
      typeof category === "object"
        ? category.name
        : `Category ${category}`
    );
  };

  const getLocation = (job) => {
    return [job.city, job.state].filter(Boolean).join(", ") ||
      job.location ||
      "Location not specified";
  };

  const getStatusLabel = (job) => {
    return job.verification_status === "verified"
      ? "Verified"
      : "Pending verification";
  };

  const activeFilterCount = Object.entries(filters).filter(
    ([key, value]) =>
      value !== "" &&
      !(key === "sort" && value === "newest")
  ).length;

  const renderSaveButton = (job) => {
    const isSaved = savedJobIds.includes(job.id);
    const isSaving = savingJobIds.includes(job.id);

    return (
      <button
        type="button"
        className={`browse-save-button ${isSaved ? "is-saved" : ""}`}
        onClick={() => handleToggleSaved(job)}
        disabled={isSaving}
      >
        {isSaving
          ? "Please wait..."
          : isSaved
          ? "♥ Saved"
          : "♡ Save Job"}
      </button>
    );
  };

  return (
    <div className="browse-jobs-page">
      <div className="browse-jobs-heading">
        <div>
          <span className="browse-eyebrow">
            {role === "organization"
              ? "ORGANIZATION WORKSPACE"
              : "INDIVIDUAL WORKSPACE"}
          </span>

          <h1>Browse Jobs</h1>

          <p>
            Discover opportunities. Connect careers.
          </p>
        </div>

        <button
          type="button"
          className="browse-refresh-button"
          onClick={() => {
            loadJobs(true);
            loadSavedJobs();
          }}
          disabled={loading || refreshing}
        >
          {refreshing ? "Refreshing..." : "↻ Refresh"}
        </button>
      </div>

      <div className="browse-results-summary">
        <div>
          <span>Available Opportunities</span>
          <strong>{jobs.length}</strong>
        </div>

        <p>
          Explore job opportunities posted by individuals
          and organizations.
        </p>
      </div>

      <section className="browse-filter-panel">
        <div className="browse-filter-heading">
          <div>
            <h2>Find Your Opportunity</h2>
            <p>Search and filter jobs based on your preferences.</p>
          </div>

          <button
            type="button"
            className="browse-clear-button"
            onClick={clearFilters}
            disabled={activeFilterCount === 0}
          >
            Clear filters
            {activeFilterCount > 0 && ` (${activeFilterCount})`}
          </button>
        </div>

        <div className="browse-filter-grid">
          <div className="browse-filter-field browse-search-field">
            <label htmlFor="browse-search">Search jobs</label>
            <input
              id="browse-search"
              type="search"
              placeholder="Job title, company, skills..."
              value={filters.search}
              onChange={(event) =>
                updateFilter("search", event.target.value)
              }
            />
          </div>

          <div className="browse-filter-field">
            <label htmlFor="browse-category">Category</label>
            <select
              id="browse-category"
              value={filters.category}
              onChange={(event) =>
                updateFilter("category", event.target.value)
              }
            >
              <option value="">All categories</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="browse-filter-field">
            <label htmlFor="browse-job-type">Job type</label>
            <select
              id="browse-job-type"
              value={filters.job_type}
              onChange={(event) =>
                updateFilter("job_type", event.target.value)
              }
            >
              <option value="">All types</option>
              <option value="full-time">Full Time</option>
              <option value="part-time">Part Time</option>
              <option value="freelance">Freelance</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
            </select>
          </div>

          <div className="browse-filter-field">
            <label htmlFor="browse-experience">Experience</label>
            <input
              id="browse-experience"
              type="text"
              placeholder="e.g. Fresher"
              value={filters.experience}
              onChange={(event) =>
                updateFilter("experience", event.target.value)
              }
            />
          </div>

          <div className="browse-filter-field">
            <label htmlFor="browse-location">Location</label>
            <input
              id="browse-location"
              type="text"
              placeholder="City, state or pincode"
              value={filters.location}
              onChange={(event) =>
                updateFilter("location", event.target.value)
              }
            />
          </div>

          <div className="browse-filter-field">
            <label htmlFor="browse-verification">Verification</label>
            <select
              id="browse-verification"
              value={filters.verification}
              onChange={(event) =>
                updateFilter("verification", event.target.value)
              }
            >
              <option value="">All statuses</option>
              <option value="verified">Verified only</option>
              <option value="pending">Pending verification</option>
            </select>
          </div>

          <div className="browse-filter-field">
            <label htmlFor="browse-sort">Sort by</label>
            <select
              id="browse-sort"
              value={filters.sort}
              onChange={(event) =>
                updateFilter("sort", event.target.value)
              }
            >
              <option value="newest">Newest first</option>
              <option value="deadline">Application deadline</option>
              <option value="oldest">Oldest first</option>
            </select>
          </div>
        </div>
      </section>

      <section className="browse-listing-section">
        <div className="browse-listing-heading">
          <div>
            <h2>Available Jobs</h2>
            <p>{jobs.length} opportunities found</p>
          </div>
        </div>

        {loading ? (
          <div className="browse-state">
            <div className="browse-loader" />
            <p>Loading available jobs...</p>
          </div>
        ) : error ? (
          <div className="browse-state browse-error">
            <h3>Unable to load jobs</h3>
            <p>{error}</p>
            <button
              type="button"
              onClick={() => loadJobs(true)}
            >
              Try again
            </button>
          </div>
        ) : jobs.length === 0 ? (
          <div className="browse-state browse-empty">
            <div className="browse-empty-icon">⌕</div>
            <h3>No jobs found</h3>
            <p>
              Try changing your search or filters to find
              more opportunities.
            </p>
            <button type="button" onClick={clearFilters}>
              Clear all filters
            </button>
          </div>
        ) : (
          <div className="browse-job-grid">
            {jobs.map((job) => (
              <article className="browse-job-card" key={job.id}>
                <div className="browse-job-card-top">
                  <div className="browse-company-avatar">
                    {getEmployerName(job).charAt(0).toUpperCase()}
                  </div>

                  <span
                    className={`browse-verification ${
                      job.verification_status === "verified"
                        ? "is-verified"
                        : "is-pending"
                    }`}
                  >
                    {getStatusLabel(job)}
                  </span>
                </div>

                <h3>{job.title}</h3>

                <p className="browse-company-name">
                  {getEmployerName(job)}
                </p>

                <div className="browse-job-meta">
                  <span>⌖ {getLocation(job)}</span>
                  <span>
                    ◷ {job.job_type
                      ? job.job_type.replace("-", " ")
                      : "Job type not specified"}
                  </span>
                  <span>▤ {job.experience || "Experience not specified"}</span>
                </div>

                <div className="browse-category-list">
                  {getCategories(job).map((name, index) => (
                    <span key={`${name}-${index}`}>{name}</span>
                  ))}
                </div>

                <div className="browse-job-card-footer">
                  <div>
                    <small>Application deadline</small>
                    <strong>{formatDate(job.deadline)}</strong>
                  </div>

                  <div className="browse-job-actions">
                    {renderSaveButton(job)}

                    <button
                      type="button"
                      onClick={() => setSelectedJob(job)}
                    >
                      View Details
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
          className="browse-modal-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelectedJob(null);
            }
          }}
        >
          <section
            className="browse-job-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="browse-modal-title"
          >
            <div className="browse-modal-header">
              <div>
                <span className="browse-eyebrow">JOB DETAILS</span>
                <h2 id="browse-modal-title">{selectedJob.title}</h2>
              </div>

              <button
                type="button"
                className="browse-modal-close"
                onClick={() => setSelectedJob(null)}
                aria-label="Close job details"
              >
                ×
              </button>
            </div>

            <div className="browse-modal-content">
              <p className="browse-modal-company">
                {getEmployerName(selectedJob)}
              </p>

              <div className="browse-modal-meta">
                <span>{getLocation(selectedJob)}</span>
                <span>
                  {selectedJob.job_type?.replace("-", " ") ||
                    "Job type not specified"}
                </span>
                <span>
                  {selectedJob.experience || "Experience not specified"}
                </span>
              </div>

              <div className="browse-modal-status">
                {getStatusLabel(selectedJob)}
              </div>

              <h3>Job Description</h3>
              <p className="browse-description">
                {selectedJob.description || "No description provided."}
              </p>

              <h3>Required Skills</h3>
              <p className="browse-description">
                {selectedJob.skills || "Skills not specified."}
              </p>

              <h3>Categories</h3>
              <div className="browse-category-list">
                {getCategories(selectedJob).map((name, index) => (
                  <span key={`${name}-${index}`}>{name}</span>
                ))}
              </div>

              <h3>Job Information</h3>

              <div className="browse-detail-grid">
                <div>
                  <small>Deadline</small>
                  <strong>{formatDate(selectedJob.deadline)}</strong>
                </div>

                <div>
                  <small>Vacancies</small>
                  <strong>{selectedJob.vacancies || "Not specified"}</strong>
                </div>

                <div>
                  <small>Minimum salary</small>
                  <strong>
                    {selectedJob.min_salary ?? "Not specified"}
                  </strong>
                </div>

                <div>
                  <small>Maximum salary</small>
                  <strong>
                    {selectedJob.max_salary ?? "Not specified"}
                  </strong>
                </div>

                <div>
                  <small>HR contact</small>
                  <strong>{selectedJob.hr_name || "Not provided"}</strong>
                </div>

                <div>
                  <small>HR email</small>
                  <strong>{selectedJob.hr_email || "Not provided"}</strong>
                </div>

                <div>
                  <small>HR phone</small>
                  <strong>{selectedJob.hr_phone || "Not provided"}</strong>
                </div>
              </div>

              {selectedJob.location_url && (
                <a
                  className="browse-external-link"
                  href={selectedJob.location_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  View location
                </a>
              )}

              {selectedJob.website && (
                <a
                  className="browse-external-link"
                  href={selectedJob.website}
                  target="_blank"
                  rel="noreferrer"
                >
                  Visit website
                </a>
              )}
            </div>

            <div className="browse-modal-footer">
              {renderSaveButton(selectedJob)}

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

export default BrowseJobs;
