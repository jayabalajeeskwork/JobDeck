
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BriefcaseBusiness,
  Eye,
  EyeOff,
  LockKeyhole,
  UserRound,
  Users,
  Building2,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import JDLogo from "../../components/JDLogo";
import "./Login.css";

function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [form, setForm] = useState({
    username: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const loggedInUser = await login(
        form.username.trim(),
        form.password
      );

      const routes = {
        admin: "/admin",
        individual: "/individual",
        organization: "/organization",
      };

      navigate(routes[loggedInUser.role] || "/login", {
        replace: true,
      });
    } catch (err) {
      const data = err.response?.data;

      setError(
        data?.message ||
        data?.detail ||
        "Unable to log in. Please check your credentials."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page login-page">

      <section className="login-brand-panel">
        <div className="login-brand-content">
          <JDLogo light />

          <div className="login-brand-message">
            <span className="login-eyebrow">
              <Sparkles size={15} />
              YOUR NEXT CHAPTER STARTS HERE
            </span>

            <h1>
              Discover opportunities.
              <br />
              <span>Build your future.</span>
            </h1>

            <p>
              Explore career opportunities, connect with
              organizations and take the next step in your
              professional journey.
            </p>
          </div>

          <div className="login-feature-list">
            <div>
              <BriefcaseBusiness size={20} />
              <span>Explore opportunities</span>
            </div>

            <div>
              <Users size={20} />
              <span>Connect with organizations</span>
            </div>

            <div>
              <Building2 size={20} />
              <span>Grow your professional network</span>
            </div>
          </div>

          <div className="login-brand-footer">
            Discover opportunities. Connect careers.
          </div>
        </div>
      </section>

      <section className="login-form-panel">
        <div className="login-form-container">

          <div className="login-mobile-logo">
            <JDLogo />
          </div>

          <div className="login-heading">
            <span>WELCOME BACK</span>
            <h2>Sign in to JobDeck</h2>
            <p>
              Enter your account details to continue.
            </p>
          </div>

          <form onSubmit={handleSubmit}>

            {error && (
              <div className="auth-error">
                {error}
              </div>
            )}

            <div className="auth-field">
              <label htmlFor="username">Username</label>

              <div className="auth-input-wrapper">
                <UserRound size={19} />

                <input
                  id="username"
                  type="text"
                  name="username"
                  placeholder="Enter your username"
                  value={form.username}
                  onChange={handleChange}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>

              <div className="auth-input-wrapper">
                <LockKeyhole size={19} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            <div className="login-forgot-row">
              <Link to="/forgot-password">
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              className="auth-submit-button"
              disabled={submitting}
            >
              {submitting ? "Signing in..." : "Sign in"}
              {!submitting && <ArrowRight size={19} />}
            </button>

          </form>

          <div className="login-register-section">
            <p>Don't have an account?</p>

            <div className="login-register-links">
              <Link to="/register/individual">
                Individual registration
              </Link>

              <span>or</span>

              <Link to="/register/organization">
                Organization registration
              </Link>
            </div>
          </div>

          <div className="login-bottom-note">
            © {new Date().getFullYear()} JobDeck. All rights reserved.
          </div>

        </div>
      </section>

    </div>
  );
}

export default Login;
