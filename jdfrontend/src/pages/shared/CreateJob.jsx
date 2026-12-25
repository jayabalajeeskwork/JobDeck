
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../services/api";
import "./CreateJob.css";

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

const CreateJob = ({ role = "individual" }) => {
  const navigate = useNavigate();
  const isOrganization = role === "organization";

  const [form, setForm] = useState(initialForm);
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/jobs/categories/active/");
        setCategories(response.data.categories || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Unable to load job categories."
        );
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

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
      const alreadySelected = previous.categories.includes(categoryId);

      return {
        ...previous,
        categories: alreadySelected
          ? previous.categories.filter((id) => id !== categoryId)
          : [...previous.categories, categoryId],
      };
    });

    setFieldErrors((previous) => ({
      ...previous,
      categories: "",
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setFieldErrors({});

    if (form.categories.length === 0) {
      setFieldErrors({
        categories: "Please select at least one category.",
      });
      return;
    }

    if (
      isOrganization &&
      form.hr_phone &&
      !/^\d{10}$/.test(form.hr_phone)
    ) {
      setFieldErrors({
        hr_phone: "Enter exactly 10 digits.",
      });
      return;
    }

    if (
      form.min_salary &&
      form.max_salary &&
      Number(form.min_salary) > Number(form.max_salary)
    ) {
      setFieldErrors({
        max_salary: "Maximum salary cannot be less than minimum salary.",
      });
      return;
    }

    const payload = {
      ...form,
      min_salary: form.min_salary || null,
      max_salary: form.max_salary || null,
      vacancies: form.vacancies || null,
    };

    try {
      setSubmitting(true);

      const response = await api.post("/jobs/my/", payload);

      setSuccess(
        response.data.message || "Job posted successfully."
      );

      setForm(initialForm);

      // Navigate to the user's job list after successful creation.
      setTimeout(() => {
        navigate(
          isOrganization
            ? "/organization/jobs"
            : "/individual/jobs"
        );
      }, 900);
    } catch (err) {
      const responseData = err.response?.data || {};

      if (
        typeof responseData === "object" &&
        !Array.isArray(responseData)
      ) {
        const nextErrors = {};

        Object.entries(responseData).forEach(([key, value]) => {
          if (key !== "message") {
            nextErrors[key] = Array.isArray(value)
              ? value.join(" ")
              : typeof value === "string"
                ? value
                : JSON.stringify(value);
          }
        });

        setFieldErrors(nextErrors);
      }

      setError(
        responseData.message ||
          "Unable to post your job. Please check the entered details."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const fieldError = (name) =>
    fieldErrors[name] ? (
      <small className="create-job-field-error">
        {fieldErrors[name]}
      </small>
    ) : null;

  return (
    <div className="create-job-page">
      <div className="create-job-heading">
        <div>
          <span className="create-job-eyebrow">
            {isOrganization ? "ORGANIZATION WORKSPACE" : "INDIVIDUAL WORKSPACE"}
          </span>
          <h1>Post a Job</h1>
          <p>
            Share an opportunity and connect with suitable candidates.
          </p>
        </div>
      </div>

      {error && (
        <div className="create-job-alert create-job-alert-error">
          {error}
        </div>
      )}

      {success && (
        <div className="create-job-alert create-job-alert-success">
          {success}
        </div>
      )}

      <form className="create-job-form" onSubmit={handleSubmit}>
        <section className="create-job-section">
          <h2>Basic Job Information</h2>

          <div className="create-job-grid">
            <div className="create-job-field full-width">
              <label htmlFor="title">Job Title *</label>
              <input
                id="title"
                name="title"
                value={form.title}
                onChange={handleChange}
                placeholder="e.g. React Developer"
                required
              />
              {fieldError("title")}
            </div>

            <div className="create-job-field">
              <label htmlFor="job_type">
                Job Type {isOrganization ? "*" : ""}
              </label>
              <select
                id="job_type"
                name="job_type"
                value={form.job_type}
                onChange={handleChange}
                required={isOrganization}
              >
                <option value="">Select job type</option>
                <option value="full-time">Full Time</option>
                <option value="part-time">Part Time</option>
                <option value="freelance">Freelance</option>
                <option value="contract">Contract</option>
                <option value="internship">Internship</option>
              </select>
              {fieldError("job_type")}
            </div>

            <div className="create-job-field">
              <label htmlFor="deadline">Application Deadline *</label>
              <input
                id="deadline"
                type="date"
                name="deadline"
                min={new Date().toLocaleDateString("en-CA")}
                value={form.deadline}
                onChange={handleChange}
                required
              />
              {fieldError("deadline")}
            </div>

            <div className="create-job-field full-width">
              <label>Job Categories *</label>

              {loadingCategories ? (
                <p className="create-job-muted">
                  Loading categories...
                </p>
              ) : categories.length === 0 ? (
                <p className="create-job-muted">
                  No active categories are available. Please contact the administrator.
                </p>
              ) : (
                <div className="create-job-category-list">
                  {categories.map((category) => (
                    <label
                      className="create-job-category-option"
                      key={category.id}
                    >
                      <input
                        type="checkbox"
                        checked={form.categories.includes(category.id)}
                        onChange={() =>
                          handleCategoryChange(category.id)
                        }
                      />
                      <span>{category.name}</span>
                    </label>
                  ))}
                </div>
              )}

              {fieldError("categories")}
            </div>

            <div className="create-job-field full-width">
              <label htmlFor="description">
                Job Description {isOrganization ? "*" : ""}
              </label>
              <textarea
                id="description"
                name="description"
                rows="5"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe the role and responsibilities..."
                required={isOrganization}
              />
              {fieldError("description")}
            </div>

            <div className="create-job-field full-width">
              <label htmlFor="skills">
                Required Skills {isOrganization ? "*" : ""}
              </label>
              <textarea
                id="skills"
                name="skills"
                rows="3"
                value={form.skills}
                onChange={handleChange}
                placeholder="React, JavaScript, Python..."
                required={isOrganization}
              />
              {fieldError("skills")}
            </div>
          </div>
        </section>

        <section className="create-job-section">
          <h2>Experience and Compensation</h2>

          <div className="create-job-grid">
            <div className="create-job-field">
              <label htmlFor="experience">
                Experience {isOrganization ? "*" : ""}
              </label>
              <input
                id="experience"
                name="experience"
                value={form.experience}
                onChange={handleChange}
                placeholder="e.g. 0-2 years"
                required={isOrganization}
              />
              {fieldError("experience")}
            </div>

            <div className="create-job-field">
              <label htmlFor="vacancies">Number of Vacancies</label>
              <input
                id="vacancies"
                type="number"
                min="1"
                name="vacancies"
                value={form.vacancies}
                onChange={handleChange}
                placeholder="e.g. 5"
              />
              {fieldError("vacancies")}
            </div>

            <div className="create-job-field">
              <label htmlFor="min_salary">
                Minimum Salary (₹) {isOrganization ? "*" : ""}
              </label>
              <input
                id="min_salary"
                type="number"
                min="0"
                name="min_salary"
                value={form.min_salary}
                onChange={handleChange}
                placeholder="e.g. 15000"
                required={isOrganization && !form.max_salary}
              />
              {fieldError("min_salary")}
            </div>

            <div className="create-job-field">
              <label htmlFor="max_salary">Maximum Salary (₹)</label>
              <input
                id="max_salary"
                type="number"
                min="0"
                name="max_salary"
                value={form.max_salary}
                onChange={handleChange}
                placeholder="e.g. 30000"
              />
              {fieldError("max_salary")}
            </div>
          </div>
        </section>

        <section className="create-job-section">
          <h2>Job Location</h2>

          <div className="create-job-grid">
            <div className="create-job-field full-width">
              <label htmlFor="location">Address *</label>
              <textarea
                id="location"
                name="location"
                rows="2"
                value={form.location}
                onChange={handleChange}
                placeholder="Office address or work location"
                required
              />
              {fieldError("location")}
            </div>

            <div className="create-job-field">
              <label htmlFor="city">City / District *</label>
              <input
                id="city"
                name="city"
                value={form.city}
                onChange={handleChange}
                required
              />
              {fieldError("city")}
            </div>

            <div className="create-job-field">
              <label htmlFor="state">State *</label>
              <input
                id="state"
                name="state"
                value={form.state}
                onChange={handleChange}
                required
              />
              {fieldError("state")}
            </div>

            <div className="create-job-field">
              <label htmlFor="pincode">Pincode *</label>
              <input
                id="pincode"
                name="pincode"
                inputMode="numeric"
                maxLength="10"
                value={form.pincode}
                onChange={handleChange}
                required
              />
              {fieldError("pincode")}
            </div>
          </div>
        </section>

        {isOrganization && (
          <section className="create-job-section">
            <h2>HR and Company Contact</h2>

            <div className="create-job-grid">
              <div className="create-job-field">
                <label htmlFor="hr_name">HR Name *</label>
                <input
                  id="hr_name"
                  name="hr_name"
                  value={form.hr_name}
                  onChange={handleChange}
                  required
                />
                {fieldError("hr_name")}
              </div>

              <div className="create-job-field">
                <label htmlFor="hr_email">HR Email *</label>
                <input
                  id="hr_email"
                  type="email"
                  name="hr_email"
                  value={form.hr_email}
                  onChange={handleChange}
                  required
                />
                {fieldError("hr_email")}
              </div>

              <div className="create-job-field">
                <label htmlFor="hr_phone">HR Phone *</label>
                <input
                  id="hr_phone"
                  name="hr_phone"
                  inputMode="numeric"
                  maxLength="10"
                  value={form.hr_phone}
                  onChange={handleChange}
                  required
                />
                {fieldError("hr_phone")}
              </div>

              <div className="create-job-field">
                <label htmlFor="website">Company Website *</label>
                <input
                  id="website"
                  type="url"
                  name="website"
                  value={form.website}
                  onChange={handleChange}
                  placeholder="https://example.com"
                  required
                />
                {fieldError("website")}
              </div>

              <div className="create-job-field full-width">
                <label htmlFor="location_url">Location URL *</label>
                <input
                  id="location_url"
                  type="url"
                  name="location_url"
                  value={form.location_url}
                  onChange={handleChange}
                  placeholder="https://maps.google.com/..."
                  required
                />
                {fieldError("location_url")}
              </div>
            </div>
          </section>
        )}

        <div className="create-job-footer">
          <button
            type="button"
            className="create-job-cancel"
            onClick={() => navigate(-1)}
            disabled={submitting}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="create-job-submit"
            disabled={submitting || loadingCategories}
          >
            {submitting ? "Posting..." : "Post Job"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateJob;
