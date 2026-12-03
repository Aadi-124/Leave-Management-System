import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut } from "lucide-react";

import { getProfile, logout } from "../api";
import "./Profile.css";

export default function Profile() {
  const navigate = useNavigate();

  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getProfile()
      .then((user) => setProfile(user))
      .catch(() => setError("Could not load your profile. Please refresh the page."))
      .finally(() => setLoading(false));
  }, []);

  function signOut() {
    logout();
    navigate("/login");
  }

  // Only show rows that have a value
  const rows = profile
    ? [
        { label: "Email", value: profile.email },
        { label: "Role", value: profile.role },
        { label: "Team", value: profile.team },
        { label: "Department", value: profile.department },
        { label: "Employee code", value: profile.employeeCode },
      ].filter((row) => row.value)
    : [];

  return (
    <div className="page-stack narrow-page">

      <div className="page-heading">
        <div className="page-heading-content">
          <p className="eyebrow">MY ACCOUNT</p>
          <h1>Profile</h1>
          <p className="muted">Your details as your teammates see them.</p>
        </div>
      </div>

      {loading && <p className="muted">Loading your profile...</p>}
      {error && <div className="alert alert-error">{error}</div>}

      {profile && (
        <section className="panel">
          <div className="profile-top">
            <div className="avatar profile-avatar">{profile.name.charAt(0).toUpperCase()}</div>
            <h2 className="profile-name">{profile.name}</h2>
          </div>

          <dl className="profile-list">
            {rows.map((row) => (
              <div className="profile-row" key={row.label}>
                <dt>{row.label}</dt>
                <dd>{row.value}</dd>
              </div>
            ))}
          </dl>

          <div className="form-actions">
            <button className="button button-secondary" onClick={signOut}>
              <LogOut size={16} /> Sign out
            </button>
          </div>
        </section>
      )}

    </div>
  );
}
