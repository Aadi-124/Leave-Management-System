
import { useQuery } from "@tanstack/react-query";
import { api } from "../api";
import EmptyState from "../components/EmptyState";

export default function Team() {
  const q = useQuery({
    queryKey: ["team"],
    queryFn: async () => (await api.get("/team")).data.users,
  });

  const employees = q.data || [];

  return (
    <div className="page-stack">

      {/* Header */}
      <div className="page-heading">
        <div className="page-heading-content">
          <p className="eyebrow">TEAM WORKSPACE</p>
          <h1>My Team</h1>
          <p className="muted">
            Get to know your teammates and their team information.
          </p>
        </div>
      </div>

      {/* Employee Directory */}
      <section className="panel">

        <h2>Team Directory</h2>
        <p className="muted">
          Employees who belong to your team.
        </p>

        {/* Loading */}
        {q.isLoading && (
          <p className="muted">Loading team members...</p>
        )}

        {/* Error */}
        {q.isError && (
          <div className="alert alert-error">
            Unable to load team members.
          </div>
        )}

        {/* Employee List */}
        {!q.isLoading && !q.isError && (
          employees.length === 0 ? (
            <EmptyState
              title="No team members found"
              message="Your team members will appear here."
            />
          ) : (
            <div className="table-scroll">

              <table>
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Employee Code</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Role</th>
                  </tr>
                </thead>

                <tbody>
                  {employees.map((user: any) => (
                    <tr key={user._id}>

                      <td>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 10,
                          }}
                        >
                          <div className="avatar avatar-sm">
                            {user.name?.slice(0, 1).toUpperCase()}
                          </div>

                          <b>{user.name}</b>
                        </div>
                      </td>

                      <td>{user.employeeCode || "—"}</td>

                      <td>{user.email}</td>

                      <td>{user.department || "—"}</td>

                      <td className="capitalize">
                        {user.role}
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>

            </div>
          )
        )}

      </section>
    </div>
  );
}
