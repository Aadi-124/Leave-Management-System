
import { useState } from "react";
import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";
import { login } from "../api";
import { CheckCircle } from "lucide-react";
import { Navigate } from "react-router-dom";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();
  function handleSubmit(e: any) {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    login(email, password)
      .then((user) => {
        console.log("Login successful:", user);
        setSuccess("Login successful! Welcome back.");
        navigate("/");
      })
      .catch((error) => {
        setError(error.response?.data?.message || "Invalid email or password");
      })
      .finally(() => {
        setLoading(false);
      });
  }

  return (
    <main className="login-page">
      <div className="login-shell">

        <aside className="login-visual" aria-hidden="true">
          <BuildingIllustration />
        </aside>

        <section className="login-panel">
          <div className="login-card">

            <img className="login-logo" src="/kripya-logo.png" alt="Kripya Logo" />

            <h1 className="login-title">Login</h1>

            <form className="login-form" onSubmit={handleSubmit}>
              {success && (
                <div className="login-alert login-alert--success">
                  <CheckCircle size={18} />
                  <span>{success}</span>
                </div>
              )}

              {error && (
                <div className="login-alert login-alert--error">
                  <AlertCircle size={18} />
                  <span>{error}</span>
                </div>
              )}


              <div className="field">
                <label className="field__label" htmlFor="email">
                  Email
                </label>

                <div className="field__control">
                  <input
                    id="email"
                    className="field__input"
                    type="email"
                    placeholder="username@gmail.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="field">
                <label className="field__label" htmlFor="password">
                  Password
                </label>

                <div className="field__control">
                  <input
                    id="password"
                    className="field__input field__input--has-icon"
                    type={showPassword ? "text" : "password"}
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />

                  <button
                    type="button"
                    className="field__toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <Link className="login-forgot" to="/forgotpassword">
                Forgot Password?
              </Link>

              <button className="btn-primary" type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="spinner" size={18} />
                    <span>Signing in</span>
                  </>
                ) : "Sign in"}
              </button>

            </form>

            <p className="login-divider">Or continue with</p>

            <div className="login-social" style={{ marginTop: 16 }}>
              <button type="button" className="social-btn">
                <GoogleIcon />
              </button>

              <button type="button" className="social-btn">
                <GitHubIcon />
              </button>

              <button type="button" className="social-btn">
                <FacebookIcon />
              </button>
            </div>

            <p className="login-register">
              Don't have an account yet?{" "}
              <Link to="/register">Register for free</Link>
            </p>

          </div>
        </section>
      </div>
    </main>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.5 12.27c0-.85-.08-1.67-.22-2.45H12v4.64h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.56-5.17 3.56-8.81z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.94-2.92l-3.88-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.94H1.28v3.1A12 12 0 0 0 12 24z" />
      <path fill="#FBBC05" d="M5.29 14.29a7.2 7.2 0 0 1 0-4.58v-3.1H1.28a12 12 0 0 0 0 10.78l4.01-3.1z" />
      <path fill="#EA4335" d="M12 4.77c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4.01 3.1C6.23 6.88 8.88 4.77 12 4.77z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="#262626">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
    </svg>
  );
}

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" fill="#1877F2">
      <path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.413c0-3.026 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.971h-1.513c-1.491 0-1.956.93-1.956 1.886v2.264h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" />
    </svg>
  );
}

function BuildingIllustration() {
  return (
    <svg viewBox="0 0 600 800" preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#E1EDF3" />
          <stop offset="1" stopColor="#F7FAFC" />
        </linearGradient>
        <linearGradient id="faceL" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#A9D0E0" />
          <stop offset="1" stopColor="#D5E8F1" />
        </linearGradient>
        <linearGradient id="faceR" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#C9E1EC" />
          <stop offset="1" stopColor="#F2F8FB" />
        </linearGradient>
        <pattern id="gridL" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="skewY(-43)">
          <rect width="34" height="34" fill="none" stroke="#6C9DB3" strokeOpacity="0.55" />
        </pattern>
        <pattern id="gridR" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="skewY(43)">
          <rect width="34" height="34" fill="none" stroke="#8DB4C6" strokeOpacity="0.45" />
        </pattern>
      </defs>

      <rect width="600" height="800" fill="url(#sky)" />
      <polygon points="40,800 40,300 320,40 320,800" fill="url(#faceL)" />
      <polygon points="40,800 40,300 320,40 320,800" fill="url(#gridL)" />
      <polygon points="320,40 580,280 580,800 320,800" fill="url(#faceR)" />
      <polygon points="320,40 580,280 580,800 320,800" fill="url(#gridR)" />
      <line x1="320" y1="40" x2="320" y2="800" stroke="#4F7F95" strokeWidth="2" />
    </svg>
  );
}
