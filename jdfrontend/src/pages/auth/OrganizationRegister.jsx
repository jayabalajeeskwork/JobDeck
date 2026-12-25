
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  ArrowLeft,
  Building2,
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  MapPin,
  FileText,
  Eye,
  EyeOff,
} from "lucide-react";

import api from "../../services/api";
import JDLogo from "../../components/JDLogo";
import "./OrganizationRegister.css";

function OrganizationRegister() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    username: "",
    password: "",
    confirm_password: "",
    organization_name: "",
    office_phone: "",
    organization_email: "",
    gst_registered: false,
    gst_number: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    owner_name: "",
    owner_email: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    if (name === "office_phone" && !/^\d{0,10}$/.test(value)) return;
    if (name === "pincode" && !/^\d{0,6}$/.test(value)) return;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
      ...(name === "gst_registered" && !checked
        ? { gst_number: "" }
        : {}),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (form.password !== form.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    if (form.office_phone.length !== 10) {
      setError("Enter a valid 10-digit office phone number.");
      return;
    }

    if (form.pincode.length !== 6) {
      setError("Enter a valid 6-digit pincode.");
      return;
    }

    if (form.gst_registered && !form.gst_number.trim()) {
      setError("Please enter your GST number.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        username: form.username.trim(),
        password: form.password,
        organization_name: form.organization_name.trim(),
        office_phone: form.office_phone,
        organization_email: form.organization_email.trim(),
        gst_registered: form.gst_registered,
        gst_number: form.gst_number.trim(),
        address: form.address.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        pincode: form.pincode,
        owner_name: form.owner_name.trim(),
        owner_email: form.owner_email.trim(),
      };

      const response = await api.post(
        "/auth/register/organization/",
        payload
      );

      setSuccess(
        response.data.message ||
        "Organization registered successfully."
      );

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1500);

    } catch (err) {
      const data = err.response?.data;

      if (data && typeof data === "object") {
        const firstError = Object.values(data).flat()[0];
        setError(
          typeof firstError === "string"
            ? firstError
            : "Please check your organization details."
        );
      } else {
        setError("Unable to register. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="organization-register-page">

      <header className="organization-register-topbar">
        <JDLogo />

        <Link to="/login" className="organization-back-link">
          <ArrowLeft size={17} />
          Back to login
        </Link>
      </header>

      <main className="organization-register-main">

        <div className="organization-register-card">

          <div className="organization-register-heading">
            <div className="organization-register-icon">
              <Building2 size={25} />
            </div>

            <div>
              <span>ORGANIZATION ACCOUNT</span>
              <h1>Register your organization</h1>
              <p>
                Create an employer account and start connecting
                with potential candidates.
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>

            {error && (
              <div className="register-message register-error">
                {error}
              </div>
            )}

            {success && (
              <div className="register-message register-success">
                {success}
              </div>
            )}

            <section className="organization-form-section">

              <h3>
                <Building2 size={18} />
                Organization information
              </h3>

              <div className="organization-form-grid">

                <div className="organization-form-field full-width">
                  <label>Organization name *</label>
                  <input
                    name="organization_name"
                    value={form.organization_name}
                    onChange={handleChange}
                    placeholder="Enter organization name"
                    required
                  />
                </div>

                <div className="organization-form-field">
                  <label>Office phone *</label>
                  <div className="organization-input-icon">
                    <Phone size={17} />
                    <input
                      name="office_phone"
                      value={form.office_phone}
                      onChange={handleChange}
                      placeholder="10-digit phone number"
                      inputMode="numeric"
                      maxLength={10}
                      required
                    />
                  </div>
                </div>

                <div className="organization-form-field">
                  <label>Organization email *</label>
                  <div className="organization-input-icon">
                    <Mail size={17} />
                    <input
                      type="email"
                      name="organization_email"
                      value={form.organization_email}
                      onChange={handleChange}
                      placeholder="company@example.com"
                      required
                    />
                  </div>
                </div>

                <div className="organization-form-field full-width">
                  <label>GST registration *</label>

                  <label className="gst-checkbox">
                    <input
                      type="checkbox"
                      name="gst_registered"
                      checked={form.gst_registered}
                      onChange={handleChange}
                    />
                    <span>
                      My organization is registered under GST.
                    </span>
                  </label>

                  {!form.gst_registered && (
                    <p className="gst-help">
                      Select this option if your organization has
                      a GST registration. Otherwise, you can leave
                      it unchecked.
                    </p>
                  )}
                </div>

                {form.gst_registered && (
                  <div className="organization-form-field full-width">
                    <label>GST number *</label>
                    <div className="organization-input-icon">
                      <FileText size={17} />
                      <input
                        name="gst_number"
                        value={form.gst_number}
                        onChange={handleChange}
                        placeholder="Enter 15-character GSTIN"
                        maxLength={15}
                        required
                      />
                    </div>
                  </div>
                )}

              </div>
            </section>

            <section className="organization-form-section">

              <h3>
                <MapPin size={18} />
                Office address
              </h3>

              <div className="organization-form-grid">

                <div className="organization-form-field full-width">
                  <label>Address *</label>
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Enter complete office address"
                    rows={3}
                    required
                  />
                </div>

                <div className="organization-form-field">
                  <label>City / District *</label>
                  <input
                    name="city"
                    value={form.city}
                    onChange={handleChange}
                    placeholder="Enter city or district"
                    required
                  />
                </div>

                <div className="organization-form-field">
                  <label>State *</label>
                  <input
                    name="state"
                    value={form.state}
                    onChange={handleChange}
                    placeholder="Enter state"
                    required
                  />
                </div>

                <div className="organization-form-field">
                  <label>Pincode *</label>
                  <input
                    name="pincode"
                    value={form.pincode}
                    onChange={handleChange}
                    placeholder="6-digit pincode"
                    inputMode="numeric"
                    maxLength={6}
                    required
                  />
                </div>

              </div>
            </section>

            <section className="organization-form-section">

              <h3>
                <UserRound size={18} />
                Owner information
              </h3>

              <div className="organization-form-grid">

                <div className="organization-form-field">
                  <label>Owner name *</label>
                  <input
                    name="owner_name"
                    value={form.owner_name}
                    onChange={handleChange}
                    placeholder="Enter owner name"
                    required
                  />
                </div>

                <div className="organization-form-field">
                  <label>Owner email *</label>
                  <input
                    type="email"
                    name="owner_email"
                    value={form.owner_email}
                    onChange={handleChange}
                    placeholder="owner@example.com"
                    required
                  />
                </div>

              </div>
            </section>

            <section className="organization-form-section">

              <h3>
                <LockKeyhole size={18} />
                Login credentials
              </h3>

              <div className="organization-form-grid">

                <div className="organization-form-field full-width">
                  <label>Username *</label>
                  <input
                    name="username"
                    value={form.username}
                    onChange={handleChange}
                    placeholder="Choose a username"
                    autoComplete="username"
                    required
                  />
                </div>

                <div className="organization-form-field">
                  <label>Password *</label>
                  <div className="organization-input-icon">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Create password"
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div className="organization-form-field">
                  <label>Confirm password *</label>
                  <div className="organization-input-icon">
                    <input
                      type={showConfirmPassword ? "text" : "password"}
                      name="confirm_password"
                      value={form.confirm_password}
                      onChange={handleChange}
                      placeholder="Confirm password"
                      autoComplete="new-password"
                      required
                    />

                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>
                </div>

              </div>
            </section>

            <div className="organization-verification-note">
              Your organization account will be created with
              pending verification status. You can log in while
              verification is in progress.
            </div>

            <button
              type="submit"
              className="organization-register-submit"
              disabled={submitting}
            >
              {submitting ? "Creating account..." : "Register organization"}
              {!submitting && <ArrowRight size={19} />}
            </button>

          </form>

          <div className="organization-register-login">
            Already registered?
            {" "}
            <Link to="/login">Sign in</Link>
          </div>

        </div>

      </main>
    </div>
  );
}

export default OrganizationRegister;
