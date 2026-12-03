
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { api } from "../api";
import { errorMessage } from "../utils/errors";
import EmptyState from "../components/EmptyState";

export default function Settings() {
  const qc = useQueryClient();

  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  const [error, setError] = useState("");

  // Get company holidays
  const q = useQuery({
    queryKey: ["holidays-admin"],
    queryFn: async () =>
      (await api.get("/admin/holidays")).data.holidays,
  });

  // Add a holiday
  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      await api.post("/admin/holidays", { name, date });

      setName("");
      setDate("");

      qc.invalidateQueries({ queryKey: ["holidays-admin"] });
      qc.invalidateQueries({ queryKey: ["calendar"] });
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  // Delete a holiday
  const remove = async (id: string) => {
    if (!window.confirm("Are you sure you want to delete this holiday?")) {
      return;
    }

    setError("");

    try {
      await api.delete(`/admin/holidays/${id}`);

      qc.invalidateQueries({ queryKey: ["holidays-admin"] });
      qc.invalidateQueries({ queryKey: ["calendar"] });
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const holidays = q.data || [];

  return (
    <div className="page-stack">

      {/* Header */}
      <div className="page-heading">
        <div className="page-heading-content">
          <p className="eyebrow">WORKSPACE CONFIGURATION</p>
          <h1>Settings</h1>
          <p className="muted">
            Manage company holidays and workspace information.
          </p>
        </div>
      </div>

      {/* Add Holiday */}
      <section className="panel">
        <h2>Add Company Holiday</h2>

        <p className="muted">
          Add holidays so everyone can see them on the team calendar.
        </p>

        <form className="inline-form" onSubmit={add}>

          <div className="form-field" style={{ flex: 1, minWidth: 200 }}>
            <label className="form-label">Holiday Name</label>

            <input
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Annual Foundation Day"
              className="form-input"
            />
          </div>

          <div className="form-field" style={{ minWidth: 180 }}>
            <label className="form-label">Date</label>

            <input
              required
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="form-input"
            />
          </div>

          <button className="button button-primary" type="submit">
            Add Holiday
          </button>

        </form>

        {error && (
          <div className="alert alert-error">{error}</div>
        )}
      </section>

      {/* Holiday List */}
      <section className="panel">

        <h2>Company Holiday Calendar</h2>

        {q.isLoading ? (
          <p className="muted">Loading holidays...</p>
        ) : q.isError ? (
          <div className="alert alert-error">
            {errorMessage(q.error)}
          </div>
        ) : !holidays.length ? (
          <EmptyState
            title="No holidays configured"
            message="Company holidays will appear here."
          />
        ) : (

          <div className="simple-list">

            {holidays.map((holiday: any) => (
              <div className="simple-list-row" key={holiday._id}>

                <div className="date-tile">
                  <span className="day">
                    {new Date(holiday.date).getDate()}
                  </span>

                  <span className="month">
                    {new Date(holiday.date).toLocaleDateString(
                      undefined,
                      { month: "short" }
                    )}
                  </span>
                </div>

                <div className="event-info">
                  <b>{holiday.name}</b>

                  <small>
                    {new Date(holiday.date).getFullYear()}
                  </small>
                </div>

                <button
                  className="button button-danger button-small"
                  onClick={() => remove(holiday._id)}
                >
                  Delete
                </button>

              </div>
            ))}

          </div>
        )}

      </section>

    </div>
  );
}
