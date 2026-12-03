import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Clock, Plus, ArrowUpRight, UserX, CalendarClock } from "lucide-react";

import { getSharedLeaves } from "../api";
import { addDays, formatRange, leaveCoversDate, todayString } from "../utils/dates";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";
import "./Dashboard.css";

// How far ahead "Upcoming leave" looks
const upcomingDays = 30;

export default function Dashboard() {
  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const today = todayString();

  function loadUpcomingLeave() {
    setLoading(true);
    setError("");

    getSharedLeaves(today, addDays(today, upcomingDays))
      .then((items) => setLeaveRequests(items))
      .catch(() => setError("Could not load leave. Please refresh the page."))
      .finally(() => setLoading(false));
  }

  useEffect(loadUpcomingLeave, []);

  // Business rule: only approved leave counts as "out". Pending and planned leave is tentative.
  const leaveToday = leaveRequests.filter((leave) => leaveCoversDate(leave, today));
  const outToday = leaveToday.filter((leave) => leave.hrOneStatus === "approved");
  const pendingToday = leaveToday.filter((leave) => leave.hrOneStatus !== "approved");

  // Upcoming = starts after today (already-started leave is shown above)
  const upcomingLeave = leaveRequests.filter((leave) => leave.startDate > today);

  const stats = [
    { name: "Out today (approved)", count: outToday.length, color: "blue", icon: UserX },
    { name: "Pending for today", count: pendingToday.length, color: "yellow", icon: Clock },
    { name: `Upcoming (next ${upcomingDays} days)`, count: upcomingLeave.length, color: "green", icon: CalendarClock },
  ];

  return (
    <div className="dashboard">

      {/* Header */}
      <div className="dashboard-header">
        <div>
          <span className="dashboard-label">TEAM WORKSPACE</span>
          <h1>Who's out</h1>
          <p>See who is away today and who will be out soon.</p>
        </div>

        <Link to="/apply" className="apply-button">
          <Plus size={18} />
          Add Leave Entry
        </Link>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <p className="muted">Loading leave...</p>}

      {!loading && !error && (
        <>
          {/* Numbers */}
          <div className="balance-grid">
            {stats.map((item) => {
              const Icon = item.icon;

              return (
                <div className="balance-card" key={item.name}>
                  <div className={`balance-icon ${item.color}`}>
                    <Icon size={22} />
                  </div>

                  <p>{item.name}</p>
                  <h2>{item.count}</h2>
                  <span>Employees</span>
                </div>
              );
            })}
          </div>

          <div className="dashboard-content">

            {/* Out today */}
            <section className="dashboard-panel">
              <div className="panel-header">
                <div>
                  <h2>Out today</h2>
                  <p>Approved leave covering today.</p>
                </div>

                <Link to="/calendar" className="view-link">
                  Leave calendar <ArrowUpRight size={16} />
                </Link>
              </div>

              {outToday.length === 0 ? (
                <EmptyState title="Nobody is out today" message="Everyone with approved leave is back in the office." />
              ) : (
                <div className="table-container">
                  <table>
                    <thead>
                      <tr>
                        <th>Employee</th>
                        <th>Dates</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {outToday.map((leave) => (
                        <tr key={leave._id}>
                          <td>{leave.employeeName}</td>
                          <td>{formatRange(leave.startDate, leave.endDate)}</td>
                          <td><StatusBadge status={leave.hrOneStatus} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Tentative leave for today is kept apart from confirmed absences */}
              {pendingToday.length > 0 && (
                <div className="table-container">
                  <h3>Not confirmed yet</h3>
                  <table>
                    <tbody>
                      {pendingToday.map((leave) => (
                        <tr key={leave._id}>
                          <td>{leave.employeeName}</td>
                          <td>{formatRange(leave.startDate, leave.endDate)}</td>
                          <td><StatusBadge status={leave.hrOneStatus} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Upcoming leave */}
            <section className="dashboard-panel holiday-panel">
              <div className="panel-header">
                <div>
                  <h2>Upcoming leave</h2>
                  <p>Plan around who will be away.</p>
                </div>

                <CalendarDays size={21} className="holiday-icon" />
              </div>

              {upcomingLeave.length === 0 ? (
                <EmptyState title="No upcoming leave" message={`Nobody has leave planned in the next ${upcomingDays} days.`} />
              ) : (
                upcomingLeave.map((leave) => (
                  <div className="holiday-item" key={leave._id}>
                    <div className="holiday-date">
                      <CalendarDays size={20} />
                    </div>

                    <div>
                      <h4>{leave.employeeName}</h4>
                      <p>{formatRange(leave.startDate, leave.endDate)}</p>
                      {leave.team && <span>{leave.team}</span>}
                    </div>

                    <StatusBadge status={leave.hrOneStatus} />
                  </div>
                ))
              )}

              <Link to="/my-leaves" className="view-link">
                My leave <ArrowUpRight size={16} />
              </Link>
            </section>

          </div>
        </>
      )}

    </div>
  );
}
