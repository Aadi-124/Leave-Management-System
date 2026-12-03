
import { useState } from "react";
import "./Register.css";
import { Link, useNavigate } from "react-router-dom";
import { register } from "../api";

export default function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [error, setError] = useState("");

  function handleChange(e: any) {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  }

  function handleSubmit(e: any) {
    e.preventDefault();
    setError("");

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    register(
      formData.name.trim(),
      formData.email.trim(),
      formData.password
    )
      .then(() => {
        // Account created: go sign in with it
        navigate("/login");
      })
      .catch((err) => {
        setError(err.response?.data?.message || "Registration failed");
      });
  }

  return (
    <div className="register-page">
      <div className="register-shell">

        {/* Left visual section */}
        <section className="register-visual">
          <div className="register-visual-content">

            <div className="register-brand">
              <span className="register-brand-mark">K</span>
              <span>KRIPYA</span>
            </div>

            <div className="register-welcome">
              <span className="register-eyebrow">
                LEAVE MANAGEMENT SYSTEM
              </span>

              <h1>
                Better work.
                <br />
                Better balance.
              </h1>

              <p>
                Join your workspace and manage your leaves,
                track requests, and stay connected with your team.
              </p>
            </div>

            <div className="register-visual-footer">
              Creating Value.
            </div>

          </div>
        </section>

        {/* Right registration section */}
        <section className="register-form-panel">
          <div className="register-card">

            <div className="register-heading">
              <span className="register-heading-label">
                GET STARTED
              </span>

              <h2>Create your account</h2>

              <p>
                Enter your details to get started with your workspace.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="register-form">

              <div className="register-field">
                <label htmlFor="name">Full Name</label>

                <input
                  id="name"
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="register-field">
                <label htmlFor="email">Work Email</label>

                <input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="name@company.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="register-field">
                <label htmlFor="password">Password</label>

                <input
                  id="password"
                  type="password"
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength={8}
                  required
                />
              </div>

              <div className="register-field">
                <label htmlFor="confirmPassword">
                  Confirm Password
                </label>

                <input
                  id="confirmPassword"
                  type="password"
                  name="confirmPassword"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />
              </div>

              {error && (
                <div className="register-error" role="alert">
                  {error}
                </div>
              )}

              <button type="submit" className="register-submit">
                Create Account
                <span aria-hidden="true">→</span>
              </button>

            </form>

            <div className="register-login-link">
              Already have an account?
              <Link to="/login"> Sign in</Link>
            </div>

            <p className="register-terms">
              By creating an account, you agree to your
              organization's account policies.
            </p>

          </div>
        </section>

      </div>
    </div>
  );
}
