import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { getSharedLeaves, getTeams } from "../api";
import { formatDate, formatMonth, formatRange, getMonthGridDays, leaveCoversDate, todayString } from "../utils/dates";
import StatusBadge, { statusLabel } from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";
import "./Calendar.css";

const weekdayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
// Names shown inside one day cell before "+N more"
const maxNamesPerDay = 3;
const statusOptions = ["approved", "in_progress", "planned"];

export default function Calendar() {
  const today = todayString();

  // month is 0-11
  const [visibleMonth, setVisibleMonth] = useState({
    year: Number(today.slice(0, 4)),
    month: Number(today.slice(5, 7)) - 1,
  });
  const [selectedDate, setSelectedDate] = useState(today);

  const [leaveRequests, setLeaveRequests] = useState<any[]>([]);
  const [teams, setTeams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [nameFilter, setNameFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [teamFilter, setTeamFilter] = useState("");

  const gridDays = getMonthGridDays(visibleMonth.year, visibleMonth.month);

  // Load the leave for every day shown in the grid, again whenever the month changes
  useEffect(() => {
    setLoading(true);
    setError("");

    getSharedLeaves(gridDays[0], gridDays[gridDays.length - 1])
      .then((items) => setLeaveRequests(items))
      .catch(() => setError("Could not load the leave calendar. Please try again."))
      .finally(() => setLoading(false));
  }, [visibleMonth]);

  // The team filter only appears when teams exist
  useEffect(() => {
    getTeams()
      .then((items) => setTeams(items))
      .catch(() => setTeams([]));
  }, []);

  function goToMonth(year: number, month: number) {
    // Month arithmetic: month -1 becomes December of the previous year, 12 becomes January
    const firstOfMonth = new Date(Date.UTC(year, month, 1));
    const newYear = firstOfMonth.getUTCFullYear();
    const newMonth = firstOfMonth.getUTCMonth();

    setVisibleMonth({ year: newYear, month: newMonth });
    setSelectedDate(`${newYear}-${String(newMonth + 1).padStart(2, "0")}-01`);
  }

  function goToToday() {
    setVisibleMonth({ year: Number(today.slice(0, 4)), month: Number(today.slice(5, 7)) - 1 });
    setSelectedDate(today);
  }

  // Apply the name, status and team filters
  const filteredLeaves = leaveRequests.filter((leave) => {
    const matchesName = leave.employeeName.toLowerCase().includes(nameFilter.trim().toLowerCase());
    const matchesStatus = !statusFilter || leave.hrOneStatus === statusFilter;
    const matchesTeam = !teamFilter || leave.team === teamFilter;
    return matchesName && matchesStatus && matchesTeam;
  });

  const leaveOnSelectedDate = filteredLeaves.filter((leave) => leaveCoversDate(leave, selectedDate));

  return (
    <div className="page-stack">

      {/* Header */}
      <div className="page-heading">
        <div className="page-heading-content">
          <p className="eyebrow">SHARED CALENDAR</p>
          <h1>Leave calendar</h1>
          <p className="muted">Select a day to see who is out. Approved leave is confirmed; pending and planned leave is not.</p>
        </div>
      </div>

      <section className="panel">

        {/* Month controls */}
        <div className="cal-toolbar">
          <h2 className="cal-title">{formatMonth(visibleMonth.year, visibleMonth.month)}</h2>

          <div className="cal-buttons">
            <button className="button button-secondary button-small" onClick={() => goToMonth(visibleMonth.year, visibleMonth.month - 1)}>
              <ChevronLeft size={16} /> Previous
            </button>
            <button className="button button-secondary button-small" onClick={goToToday}>Today</button>
            <button className="button button-secondary button-small" onClick={() => goToMonth(visibleMonth.year, visibleMonth.month + 1)}>
              Next <ChevronRight size={16} />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="cal-filters">
          <input
            className="form-input"
            type="search"
            placeholder="Search by employee name"
            aria-label="Search by employee name"
            value={nameFilter}
            onChange={(e) => setNameFilter(e.target.value)}
          />

          <select className="form-select" aria-label="Filter by status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            {statusOptions.map((status) => (
              <option key={status} value={status}>{statusLabel(status)}</option>
            ))}
          </select>

          {teams.length > 0 && (
            <select className="form-select" aria-label="Filter by team" value={teamFilter} onChange={(e) => setTeamFilter(e.target.value)}>
              <option value="">All teams</option>
              {teams.map((team) => (
                <option key={team._id} value={team.name}>{team.name}</option>
              ))}
            </select>
          )}
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {loading && <p className="muted">Loading calendar...</p>}

        {/* Month grid */}
        <div className="cal-grid" aria-busy={loading}>
          {weekdayNames.map((name) => (
            <div className="cal-weekday" key={name}>{name}</div>
          ))}

          {gridDays.map((day, index) => {
            const leaveThatDay = filteredLeaves.filter((leave) => leaveCoversDate(leave, day));
            const approvedCount = leaveThatDay.filter((leave) => leave.hrOneStatus === "approved").length;
            const pendingCount = leaveThatDay.length - approvedCount;
            const isOtherMonth = Number(day.slice(5, 7)) - 1 !== visibleMonth.month;

            let className = "cal-day";
            if (isOtherMonth) className += " cal-day-other-month";
            if (day === today) className += " cal-day-today";
            if (day === selectedDate) className += " cal-day-selected";

            // The last columns open the popup to the left so it stays on screen
            const popupClass = index % 7 >= 4 ? "cal-popup cal-popup-left" : "cal-popup";

            return (
              <button
                key={day}
                className={className}
                onClick={() => setSelectedDate(day)}
                aria-pressed={day === selectedDate}
                aria-label={`${formatDate(day)}: ${approvedCount} approved, ${pendingCount} pending`}
              >
                <span className="cal-day-number">{Number(day.slice(8, 10))}</span>

                {/* Wide screens: names. Pending leave has a dashed outline and a "?" so it is not just a color. */}
                <span className="cal-names">
                  {leaveThatDay.slice(0, maxNamesPerDay).map((leave) => (
                    <span
                      key={leave._id}
                      className={`cal-name ${leave.hrOneStatus === "approved" ? "cal-name-approved" : "cal-name-pending"}`}
                      title={`${leave.employeeName}: ${statusLabel(leave.hrOneStatus)}`}
                    >
                      {leave.employeeName}
                      {leave.hrOneStatus !== "approved" && " ?"}
                    </span>
                  ))}
                  {leaveThatDay.length > maxNamesPerDay && (
                    <span className="cal-more">+{leaveThatDay.length - maxNamesPerDay} more</span>
                  )}
                </span>

                {/* Hover (or keyboard focus) shows everyone out that day */}
                {leaveThatDay.length > 0 && (
                  <span className={popupClass} aria-hidden="true">
                    <b className="cal-popup-title">{formatDate(day)} · {leaveThatDay.length} out</b>
                    {leaveThatDay.map((leave) => (
                      <span className="cal-popup-row" key={leave._id}>
                        <span>{leave.employeeName}{leave.team ? ` (${leave.team})` : ""}</span>
                        <span className={`cal-popup-status ${leave.hrOneStatus === "approved" ? "cal-name-approved" : "cal-name-pending"}`}>
                          {statusLabel(leave.hrOneStatus)}
                        </span>
                      </span>
                    ))}
                  </span>
                )}

                {/* Phones: just the numbers, names are in the list below */}
                <span className="cal-counts">
                  {approvedCount > 0 && <span className="cal-count cal-count-approved">{approvedCount}</span>}
                  {pendingCount > 0 && <span className="cal-count cal-count-pending">{pendingCount}</span>}
                </span>
              </button>
            );
          })}
        </div>

        {/* What the colors mean (colors are never the only signal) */}
        <p className="cal-legend">
          <span className="cal-name cal-name-approved">Name</span> approved leave
          <span className="cal-name cal-name-pending">Name ?</span> pending or planned leave (not confirmed)
        </p>
      </section>

      {/* Selected day */}
      <section className="panel">
        <h2>Out on {formatDate(selectedDate)}</h2>

        {!loading && leaveOnSelectedDate.length === 0 && (
          <EmptyState title="Nobody is out" message="No leave matches this day and your filters." />
        )}

        <div className="simple-list">
          {leaveOnSelectedDate.map((leave) => (
            <div className="simple-list-row cal-day-item" key={leave._id}>
              <div className="cal-day-item-info">
                <b>{leave.employeeName}</b>
                <small>
                  {formatRange(leave.startDate, leave.endDate)}
                  {leave.team ? ` · ${leave.team}` : ""}
                </small>
              </div>

              <StatusBadge status={leave.hrOneStatus} />
            </div>
          ))}
        </div>
      </section>

    </div>
  );
}
