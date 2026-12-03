
import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import StatusBadge from "../components/StatusBadge";
import EmptyState from "../components/EmptyState";
import { errorMessage } from "../utils/errors";

export default function Approvals() {
  const q = useQuery({
    queryKey: ["team-leaves"],
    queryFn: async () => (await api.get("/leaves/team")).data,
    retry: false,
  });

  const items = q.data?.items || [];

  return (
    <div className="page-stack">

      {/* Header */}
      <div className="page-heading">
        <div className="page-heading-content">
          <p className="eyebrow">TEAM WORKSPACE</p>
          <h1>Team Leave Overview</h1>
          <p className="muted">
            View your teammates' planned, pending and approved leaves.
          </p>
        </div>
      </div>

      {/* Loading */}
      {q.isLoading && (
        <p className="muted">Loading team leaves...</p>
      )}

      {/* Error */}
      {q.isError && (
        <div className="alert alert-error">
          {errorMessage(q.error)}
        </div>
      )}

      {/* Leave Entries */}
      {!q.isLoading && !q.isError && (
        <section className="panel">

          <h2>Team Leave Entries</h2>

          {!items.length ? (
            <EmptyState
              title="No leave entries found"
              message="Your teammates haven't added any leave entries yet."
            />
          ) : (
            <div className="approval-list">

              {items.map((leave: any) => (
                <article className="approval-card" key={leave._id}>

                  <div className="approval-top">
                    <div>
                      <b>{leave.employee?.name || "Team member"}</b>

                      <p className="muted">
                        {leave.employee?.department || "Team member"}
                        {" · "}
                        {leave.leaveType}
                      </p>
                    </div>

                    <StatusBadge status={leave.hrOneStatus} />
                  </div>

                  <p>
                    {new Date(leave.startDate).toLocaleDateString()}
                    {" – "}
                    {new Date(leave.endDate).toLocaleDateString()}
                  </p>

                  {leave.note && (
                    <p className="muted">{leave.note}</p>
                  )}

                  <p className="muted">
                    Last updated:{" "}
                    {new Date(leave.updatedAt).toLocaleDateString()}
                  </p>

                </article>
              ))}

            </div>
          )}

        </section>
      )}

    </div>
  );
}
