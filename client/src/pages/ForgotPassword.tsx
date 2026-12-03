
import React, { useState } from "react";
import type { FormEvent } from "react";
import "./ForgotPassword.css";
import { Link } from "react-router-dom";

interface ForgotPasswordProps {
  onSubmitEmail?: (email: string) => void | Promise<void>;
  onLogin?: () => void;
}

const ForgotPassword: React.FC<ForgotPasswordProps> = ({
  onSubmitEmail,
  onLogin,
}) => {
  const [email, setEmail] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [success, setSuccess] = useState<boolean>(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");
    setSuccess(false);

    if (!onSubmitEmail) {
      setError("Password reset service is not configured.");
      return;
    }

    try {
      setLoading(true);
      await onSubmitEmail(email.trim());
      setSuccess(true);
    } catch {
      setError("Unable to send reset instructions. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="forgot-page">
      <div className="forgot-shell">

        {/* Left visual section */}
        <section className="forgot-visual">
          <div className="forgot-visual-content">

            <div className="forgot-brand">
              <span className="forgot-brand-mark">K</span>
              <span>KRIPYA</span>
            </div>

            <div className="forgot-welcome">
              <span className="forgot-eyebrow">
                LEAVE MANAGEMENT SYSTEM
              </span>

              <h1>
                Your work.
                <br />
                Your balance.
                <br />
                Your control.
              </h1>

              <p>
                Secure access to your workspace starts here.
                Recover your account and get back to managing
                your work effortlessly.
              </p>
            </div>

            <div className="forgot-visual-footer">
              Creating Value.
            </div>

          </div>
        </section>

        {/* Right form section */}
        <section className="forgot-form-panel">
          <div className="forgot-card">

            <div className="forgot-icon">
              <svg
                width="30"
                height="30"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
                <path d="M16 3v4" />
              </svg>
            </div>

            <div className="forgot-heading">
              <span className="forgot-heading-label">
                ACCOUNT RECOVERY
              </span>

              <h2>Forgot password?</h2>

              <p>
                Don't worry! It happens. Enter your registered
                work email and we'll help you reset your password.
              </p>
            </div>

            {!success ? (
              <form
                className="forgot-form"
                onSubmit={handleSubmit}
              >
                <div className="forgot-field">
                  <label htmlFor="forgot-email">
                    Work Email
                  </label>

                  <input
                    id="forgot-email"
                    type="email"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    autoComplete="email"
                    required
                  />
                </div>

                {error && (
                  <div className="forgot-error" role="alert">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  className="forgot-submit"
                  disabled={loading}
                >
                  {loading ? "Sending..." : "Send Reset Link"}
                  {!loading && <span aria-hidden="true">→</span>}
                </button>
              </form>
            ) : (
              <div className="forgot-success" role="status">
                <div className="forgot-success-icon">
                  <svg
                    width="26"
                    height="26"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="m5 12 4 4L19 6" />
                  </svg>
                </div>

                <h3>Check your inbox</h3>

                <p>
                  If an account exists for <strong>{email}</strong>,
                  you'll receive password reset instructions shortly.
                </p>

                <button
                  type="button"
                  className="forgot-resend"
                  onClick={() => setSuccess(false)}
                >
                  Try another email
                </button>
              </div>
            )}

            <div className="forgot-login-link">
              <Link type="button" to={"/login"} style={{"color":"black"}}>
                <span aria-hidden="true">←</span>
                Back to Login
              </Link>
            </div>

            <p className="forgot-terms">
              Your account security is important to us.
            </p>

          </div>
        </section>

      </div>
    </div>
  );
};

export default ForgotPassword;
