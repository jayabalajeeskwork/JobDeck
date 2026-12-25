
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../../services/api";
import "./EditJob.css";

const initialForm = {
  title: "",
  description: "",
  job_type: "",
  categories: [],
  skills: "",
  deadline: "",
  experience: "",
  min_salary: "",
  max_salary: "",
  vacancies: "",
  location: "",
  city: "",
  state: "",
  pincode: "",
  hr_name: "",
  hr_email: "",
  hr_phone: "",
  location_url: "",
  website: "",
};

function EditJob({ role }) {
  const { jobId } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState("");

  const isOrganization = role === "organization";

  useEffect(() => {
    
const loadData = async () => {
  try {
    setLoading(true);
    setError("");

    const [jobResponse, categoryResponse] = await Promise.all([
      api.get(`/jobs/my/${jobId}/`),
      api.get("/jobs/categories/active/"),
    ]);

    // Backend returns job details inside response.data.job
    const job = jobResponse.data.job;

    const activeCategories =
      categoryResponse.data.categories || [];

    if (!job) {
      throw new Error("Job details were not returned by the server.");
    }

    setCategories(activeCategories);

    setForm({
      ...initialForm,
      ...job,

      categories: (job.categories || []).map((category) =>
        typeof category === "object"
          ? category.id
          : category
      ),

      min_salary: job.min_salary ?? "",
      max_salary: job.max_salary ?? "",
      vacancies: job.vacancies ?? "",
    });

  } catch (err) {
    setError(
      err.response?.data?.message ||
      err.message ||
      "Unable to load this job. Please try again."
    );
  } finally {
    setLoading(false);
  }
};


    loadData();
  }, [jobId]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setFieldErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  const handleCategoryChange = (categoryId) => {
    setForm((previous) => {
      const selected = previous.categories.includes(categoryId);

      return {
        ...previous,
        categories: selected
          ? previous.categories.filter((id) => id !== categoryId)
          : [...previous.categories, categoryId],
      };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setFieldErrors({});

    if (!form.categories.length) {
      setError("Please select at least one job category.");
      return;
    }

    if (
      form.hr_phone &&
      !/^\d{10}$/.test(form.hr_phone)
    ) {
      setFieldErrors({
        hr_phone: "Enter a valid 10-digit phone number.",
      });
      return;
    }

    if (
      form.min_salary &&
      form.max_salary &&
      Number(form.min_salary) > Number(form.max_salary)
    ) {
      setError("Minimum salary cannot exceed maximum salary.");
      return;
    }

    const payload = {
      ...form,
      min_salary: form.min_salary === "" ? null : form.min_salary,
      max_salary: form.max_salary === "" ? null : form.max_salary,
      vacancies: form.vacancies === "" ? null : form.vacancies,
    };

    try {
      setSaving(true);

      await api.patch(`/jobs/my/${jobId}/`, payload);

      setSuccess("Job updated successfully.");

      setTimeout(() => {
        navigate(`/${role}/jobs`);
      }, 900);
    } catch (err) {
      const responseData = err.response?.data;

      if (responseData && typeof responseData === "object") {
        const errors = {};

        Object.entries(responseData).forEach(([key, value]) => {
          errors[key] = Array.isArray(value)
            ? value.join(" ")
            : String(value);
        });

        setFieldErrors(errors);
        setError("Please correct the highlighted errors.");
      } else {
        setError("Unable to update the job. Please try again.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="edit-job-page">Loading job details...</div>;
  }

  if (error && !form.title) {
    return (
      <div className="edit-job-page">
        <div className="edit-job-alert error">{error}</div>
        <button onClick={() => navigate(`/${role}/jobs`)}>
          Back to My Job Postings
        </button>
      </div>
    );
  }

  return (
    <div className="edit-job-page">
      <div className="edit-job-heading">
        <div>
          <span className="workspace-label">
            {role.toUpperCase()} WORKSPACE
          </span>
          <h1>Edit Job</h1>
          <p>Update your job posting details.</p>
        </div>
      </div>

      {error && <div className="edit-job-alert error">{error}</div>}
      {success && <div className="edit-job-alert success">{success}</div>}

      <form className="edit-job-form" onSubmit={handleSubmit}>
        <section className="edit-job-section">
          <h2>Basic Job Information</h2>

          <div className="edit-job-grid">
            <div className="edit-job-field full">
              <label>Job Title *</label>
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                required
              />
              {fieldErrors.title && <small>{fieldErrors.title}</small>}
            </div>

            <div className="edit-job-field">
              <label>Job Type</label>
              <select
                name="job_type"
                value={form.job_type}
                onChange={handleChange}
              >
                <option value="">Select job type</option>
                <option value="full-time">Full Time</option>
                <option value="part-time">Part Time</option>
                <option value="freelance">Freelance</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
            </div>

            <div className="edit-job-field">
              <label>Application Deadline *</label>
              <input
                type="date"
                name="deadline"
                value={form.deadline}
                onChange={handleChange}
                required
              />
              {fieldErrors.deadline && <small>{fieldErrors.deadline}</small>}
            </div>

            <div className="edit-job-field full">
              <label>Job Categories *</label>
              <div className="edit-job-categories">
                {categories.map((category) => (
                  <label key={category.id} className="edit-job-category">
                    <input
                      type="checkbox"
                      checked={form.categories.includes(category.id)}
                      onChange={() => handleCategoryChange(category.id)}
                    />
                    {category.name}
                  </label>
                ))}
                {!categories.length && (
                  <p>No active categories are available.</p>
                )}
              </div>
              {fieldErrors.categories && (
                <small>{fieldErrors.categories}</small>
              )}
            </div>

            <div className="edit-job-field full">
              <label>Job Description</label>
              <textarea
                name="description"
                rows="5"
                value={form.description}
                onChange={handleChange}
              />
            </div>

            <div className="edit-job-field full">
              <label>Required Skills</label>
              <textarea
                name="skills"
                rows="3"
                value={form.skills}
                onChange={handleChange}
                placeholder="Example: React, Python, SQL"
              />
            </div>
          </div>
        </section>

        <section className="edit-job-section">
          <h2>Experience and Compensation</h2>

          <div className="edit-job-grid">
            <div className="edit-job-field">
              <label>Experience</label>
              <input
                name="experience"
                value={form.experience}
                onChange={handleChange}
              />
            </div>

            <div className="edit-job-field">
              <label>Number of Vacancies</label>
              <input
                type="number"
                min="1"
                name="vacancies"
                value={form.vacancies}
                onChange={handleChange}
              />
            </div>

            <div className="edit-job-field">
              <label>Minimum Salary (₹)</label>
              <input
                type="number"
                min="0"
                name="min_salary"
                value={form.min_salary}
                onChange={handleChange}
              />
              {fieldErrors.min_salary && <small>{fieldErrors.min_salary}</small>}
            </div>

            <div className="edit-job-field">
              <label>Maximum Salary (₹)</label>
              <input
                type="number"
                min="0"
                name="max_salary"
                value={form.max_salary}
                onChange={handleChange}
              />
              {fieldErrors.max_salary && <small>{fieldErrors.max_salary}</small>}
            </div>
          </div>
        </section>

        <section className="edit-job-section">
          <h2>Job Location</h2>

          <div className="edit-job-grid">
            <div className="edit-job-field full">
              <label>Address *</label>
              <textarea
                name="location"
                rows="2"
                value={form.location}
                onChange={handleChange}
                required
              />
            </div>

            <div className="edit-job-field">
              <label>City / District *</label>
              <input
                name="city"
                value={form.city}
                onChange={handleChange}
                required
              />
            </div>

            <div className="edit-job-field">
              <label>State *</label>
              <input
                name="state"
                value={form.state}
                onChange={handleChange}
                required
              />
            </div>

            <div className="edit-job-field">
              <label>Pincode *</label>
              <input
                name="pincode"
                value={form.pincode}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </section>

        {isOrganization && (
          <section className="edit-job-section">
            <h2>HR and Company Information</h2>

            <div className="edit-job-grid">
              <div className="edit-job-field">
                <label>HR Name *</label>
                <input
                  name="hr_name"
                  value={form.hr_name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="edit-job-field">
                <label>HR Email *</label>
                <input
                  type="email"
                  name="hr_email"
                  value={form.hr_email}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="edit-job-field">
                <label>HR Phone *</label>
                <input
                  name="hr_phone"
                  maxLength="10"
                  value={form.hr_phone}
                  onChange={handleChange}
                  required
                />
                {fieldErrors.hr_phone && <small>{fieldErrors.hr_phone}</small>}
              </div>

              <div className="edit-job-field">
                <label>Company Website *</label>
                <input
                  type="url"
                  name="website"
                  value={form.website}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="edit-job-field full">
                <label>Location URL *</label>
                <input
                  type="url"
                  name="location_url"
                  value={form.location_url}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </section>
        )}

        <div className="edit-job-actions">
          <button
            type="button"
            className="edit-job-cancel"
            onClick={() => navigate(`/${role}/jobs`)}
          >
            Cancel
          </button>

          <button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}

export default EditJob;
