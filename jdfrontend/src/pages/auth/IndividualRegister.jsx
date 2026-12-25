
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  UserPlus,
  ArrowLeft,
} from "lucide-react";

import api from "../../services/api";
import JDLogo from "../../components/JDLogo";
import "./IndividualRegister.css";

function IndividualRegister() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    username: "",
    phone: "",
    email: "",
    password: "",
    confirm_password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "phone" && !/^\d{0,10}$/.test(value)) return;

    setForm((previous) => ({
      ...previous,
      [name]: value,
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

    if (form.phone && form.phone.length !== 10) {
      setError("Enter a valid 10-digit phone number.");
      return;
    }

    setSubmitting(true);

    try {
      const payload = {
        full_name: form.full_name.trim(),
        username: form.username.trim(),
        phone: form.phone,
        email: form.email.trim(),
        password: form.password,
      };

      const response = await api.post(
        "/auth/register/individual/",
        payload
      );

      setSuccess(
        response.data.message ||
        "Your account has been created successfully."
      );

      setTimeout(() => {
        navigate("/login", { replace: true });
      }, 1200);

    } catch (err) {
      const data = err.response?.data;

      if (data && typeof data === "object") {
        const firstError = Object.values(data).flat()[0];
        setError(
          typeof firstError === "string"
            ? firstError
            : "Please check your registration details."
        );
      } else {
        setError("Unable to register. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="individual-register-page">

      <header className="register-topbar">
        <JDLogo />

        <Link to="/login" className="register-back-link">
          <ArrowLeft size={17} />
          Back to login
        </Link>
      </header>

      <main className="individual-register-main">

        <div className="individual-register-card">

          <div className="individual-register-icon">
            <UserPlus size={25} />
          </div>

          <div className="individual-register-heading">
            <span>INDIVIDUAL ACCOUNT</span>
            <h1>Create your account</h1>
            <p>
              Join JobDeck and discover your next career opportunity.
            </p>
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

            <div className="individual-form-grid">

              <div className="individual-form-field full-width">
                <label>Full name *</label>
                <div className="individual-input-wrap">
                  <UserRound size={18} />
                  <input
                    type="text"
                    name="full_name"
                    placeholder="Enter your full name"
                    value={form.full_name}
                    onChange={handleChange}
                    maxLength={150}
                    required
                  />
                </div>
              </div>

              <div className="individual-form-field full-width">
                <label>Username *</label>
                <div className="individual-input-wrap">
                  <UserRound size={18} />
                  <input
                    type="text"
                    name="username"
                    placeholder="Choose a username"
                    value={form.username}
                    onChange={handleChange}
                    maxLength={150}
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div className="individual-form-field">
                <label>Phone number</label>
                <div className="individual-input-wrap">
                  <Phone size={18} />
                  <input
                    type="tel"
                    name="phone"
                    placeholder="10-digit number"
                    value={form.phone}
                    onChange={handleChange}
                    inputMode="numeric"
                    maxLength={10}
                  />
                </div>
              </div>

              <div className="individual-form-field">
                <label>Email address</label>
                <div className="individual-input-wrap">
                  <Mail size={18} />
                  <input
                    type="email"
                    name="email"
                    placeholder="Enter your email"
                    value={form.email}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="individual-form-field">
                <label>Password *</label>
                <div className="individual-input-wrap">
                  <LockKeyhole size={18} />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Create password"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="individual-password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <div className="individual-form-field">
                <label>Confirm password *</label>
                <div className="individual-input-wrap">
                  <LockKeyhole size={18} />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirm_password"
                    placeholder="Confirm password"
                    value={form.confirm_password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="individual-password-toggle"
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

            <button
              type="submit"
              className="individual-register-submit"
              disabled={submitting}
            >
              {submitting ? "Creating account..." : "Create account"}
              {!submitting && <ArrowRight size={19} />}
            </button>

          </form>

          <div className="individual-register-login">
            Already have an account?
            {" "}
            <Link to="/login">Sign in</Link>
          </div>

        </div>

      </main>
    </div>
  );
}

export default IndividualRegister;
