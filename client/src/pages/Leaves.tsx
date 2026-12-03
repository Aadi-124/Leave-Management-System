
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Plus, CalendarDays } from "lucide-react";
import { getMyLeaves, updateLeaveStatus } from "../api";
import { formatRange } from "../utils/dates";
import { errorMessage } from "../utils/errors";
import { statusLabel } from "../components/StatusBadge";
import "./Leaves.css";

const statusValues = ["planned", "in_progress", "approved", "rejected", "cancelled"];

export default function Leaves() {
  // The add form sends us back here with a success message
  const location = useLocation();

  const [leaves, setLeaves] = useState<any[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(location.state?.message || "");

  function loadMyLeaves() {
    setLoading(true);

    getMyLeaves()
      .then((items) => setLeaves(items))
      .catch(() => setError("Unable to load your leave entries."))
      .finally(() => setLoading(false));
  }

  useEffect(loadMyLeaves, []);

  const filteredLeaves = leaves.filter(
    (leave) => !status || leave.hrOneStatus === status
  );

  // Change the status of one of my own entries. Cancelling uses the same call.
  function changeStatus(id: string, hrOneStatus: string) {
    setSaving(true);
    setError("");
    setSuccess("");

    updateLeaveStatus(id, hrOneStatus)
      .then(() => {
        setSuccess(hrOneStatus === "cancelled" ? "Leave entry cancelled." : "Leave entry updated.");
        loadMyLeaves(); // reload so this page matches what is saved
      })
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setSaving(false));
  }

  function cancelLeave(id: string) {
    if (!window.confirm("Are you sure you want to cancel this leave entry?")) {
      return;
    }

    changeStatus(id, "cancelled");
  }

  return (
    <div className="leaves-page">

      {/* Header */}
      <div className="leaves-header">
        <div>
          <span className="leaves-label">MY WORKSPACE</span>
          <h1>My Leave Entries</h1>
          <p>Keep your status up to date so your team can plan around you.</p>
        </div>

        <Link to="/apply" className="leaves-apply-button">
          <Plus size={18} />
          Add Leave Entry
        </Link>
      </div>

      <section className="leaves-panel">

        {/* Panel Header */}
        <div className="leaves-panel-header">
          <div>
            <h2>My Leave Entries</h2>
            <p>View and manage your leave information.</p>
          </div>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All Statuses</option>
            {statusValues.map((value) => (
              <option key={value} value={value}>{statusLabel(value)}</option>
            ))}
          </select>
        </div>

        {/* Loading */}
        {loading && (
          <p className="muted">Loading your leave entries...</p>
        )}

        {/* Error */}
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* Table */}
        {!loading && (
          <div className="leaves-table-container">

            <table className="leaves-table">
              <thead>
                <tr>
                  <th>Leave Type</th>
                  <th>Dates</th>
                  <th>Days</th>
                  <th>Note</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredLeaves.map((leave: any) => (
                  <tr key={leave._id}>

                    <td>{leave.leaveType}</td>

                    <td>
                      {formatRange(leave.startDate, leave.endDate)}
                    </td>

                    <td>{leave.totalDays || "-"}</td>

                    <td>{leave.note || "-"}</td>

                    <td>
                      <select
                        className={`leave-status-select ${leave.hrOneStatus}`}
                        value={leave.hrOneStatus}
                        aria-label="Status"
                        disabled={saving || leave.hrOneStatus === "cancelled"}
                        onChange={(e) => changeStatus(leave._id, e.target.value)}
                      >
                        {statusValues.map((value) => (
                          <option key={value} value={value}>{statusLabel(value)}</option>
                        ))}
                      </select>
                    </td>

                    <td>
                      {leave.hrOneStatus !== "cancelled" && (
                        <button
                          className="cancel-button"
                          disabled={saving}
                          onClick={() => cancelLeave(leave._id)}
                        >
                          Cancel
                        </button>
                      )}
                    </td>

                  </tr>
                ))}
              </tbody>
            </table>

            {/* Empty State */}
            {filteredLeaves.length === 0 && (
              <div className="leaves-empty">
                <CalendarDays size={30} />
                <h3>No leave entries found</h3>
                <p>Try selecting another status or add a new leave entry.</p>
              </div>
            )}

          </div>
        )}

      </section>
    </div>
  );
}
