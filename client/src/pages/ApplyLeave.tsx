
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { createLeave } from "../api";
import { errorMessage } from "../utils/errors";
import { statusLabel } from "../components/StatusBadge";

export default function ApplyLeave() {
  const nav = useNavigate();

  const [form, setForm] = useState({
    leaveType: "casual",
    startDate: "",
    endDate: "",
    hrOneStatus: "planned",
    note: "",
  });

  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const types = [
    { code: "casual", name: "Casual Leave" },
    { code: "sick", name: "Sick Leave" },
    { code: "earned", name: "Earned Leave" },
    { code: "unpaid", name: "Unpaid Leave" },
    { code: "other", name: "Other" },
  ];

  const statuses = ["planned", "in_progress", "approved"];

  function saveLeave(e: any) {
    e.preventDefault();
    setError("");

    // The server checks all of this again; these checks just give quick feedback
    if (!form.startDate || !form.endDate) {
      setError("Please choose a start date and an end date.");
      return;
    }

    if (form.endDate < form.startDate) {
      setError("End date cannot be before start date.");
      return;
    }

    setSaving(true);

    createLeave(form)
      .then(() => nav("/my-leaves", { state: { message: "Leave entry saved." } }))
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setSaving(false));
  }

  return (
    <div className="page-stack narrow-page">

      <div className="page-heading">
        <div className="page-heading-content">
          <p className="eyebrow">TEAM AVAILABILITY</p>
          <h1>Add Leave Entry</h1>
          <p className="muted">
            Let your teammates know when you are planning to be away.
          </p>
        </div>
      </div>

      <form
        className="panel form-panel"
        onSubmit={saveLeave}
      >

        {/* Leave Type */}
        <div className="form-field">
          <label className="form-label">Leave Type</label>

          <select
            value={form.leaveType}
            onChange={(e) =>
              setForm({ ...form, leaveType: e.target.value })
            }
            className="form-select"
          >
            {types.map((type) => (
              <option key={type.code} value={type.code}>
                {type.name}
              </option>
            ))}
          </select>
        </div>

        {/* Leave Dates */}
        <div className="form-grid">

          <div className="form-field">
            <label className="form-label">Start Date</label>

            <input
              type="date"
              required
              value={form.startDate}
              onChange={(e) =>
                setForm({ ...form, startDate: e.target.value })
              }
              className="form-input"
            />
          </div>

          <div className="form-field">
            <label className="form-label">End Date</label>

            <input
              type="date"
              required
              min={form.startDate || undefined}
              value={form.endDate}
              onChange={(e) =>
                setForm({ ...form, endDate: e.target.value })
              }
              className="form-input"
            />
          </div>

        </div>

        {/* HROne Status */}
        <div className="form-field">
          <label className="form-label">Status</label>

          <select
            value={form.hrOneStatus}
            onChange={(e) =>
              setForm({ ...form, hrOneStatus: e.target.value })
            }
            className="form-select"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {statusLabel(status)}
              </option>
            ))}
          </select>

          <p className="muted">
            Choose Approved only once HROne has approved it. Until then your team sees this leave as not confirmed.
          </p>
        </div>

        {/* Note */}
        <div className="form-field">
          <label className="form-label">Private note (optional, only you can see it)</label>

          <textarea
            rows={4}
            maxLength={300}
            placeholder="Anything you want to remember"
            value={form.note}
            onChange={(e) =>
              setForm({ ...form, note: e.target.value })
            }
            className="form-textarea"
          />
        </div>

        {error && (
          <div className="alert alert-error">{error}</div>
        )}

        {/* Actions */}
        <div className="form-actions">

          <button
            type="button"
            className="button button-secondary"
            onClick={() => nav(-1)}
          >
            Cancel
          </button>

          <button
            className="button button-primary"
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Leave Entry"}
          </button>

        </div>

      </form>
    </div>
  );
}
