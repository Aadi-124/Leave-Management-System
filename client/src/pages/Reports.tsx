import { useQuery } from '@tanstack/react-query';
import { api } from '../api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import EmptyState from '../components/EmptyState';

export default function Reports() {
  const q = useQuery({ queryKey: ['admin-reports'], queryFn: async () => (await api.get('/admin/reports')).data });

  const download = async () => {
    const r = await api.get('/admin/reports.csv', { responseType: 'blob' });
    const url = URL.createObjectURL(r.data);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'leave-report.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page-stack">
      <div className="page-heading">
        <div className="page-heading-content">
          <p className="eyebrow">INSIGHTS</p>
          <h1>Leave reports</h1>
          <p className="muted">Approved leave trends across the organisation.</p>
        </div>
        <button className="button button-secondary" onClick={download}>
          Export CSV
        </button>
      </div>

      {q.isLoading ? (
        <p className="muted">Loading reports&hellip;</p>
      ) : q.isError ? (
        <div className="alert alert-error">Unable to load reports.</div>
      ) : (
        <>
          <section className="panel">
            <h2>Leave days by month</h2>
            {q.data.byMonth?.length ? (
              <div className="chart-wrap">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={q.data.byMonth} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                    <XAxis type="number" allowDecimals={false} />
                    <YAxis dataKey="_id" type="category" width={80} tick={{ fontSize: 12 }} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: 'var(--color-bg-secondary)',
                        border: '1px solid var(--color-border-light)',
                        borderRadius: 'var(--radius-lg)',
                        boxShadow: 'var(--shadow-elevated)',
                        padding: '12px 16px',
                      }}
                    />
                    <Bar dataKey="days" fill="var(--color-primary)" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <EmptyState title="No report data yet" />
            )}
          </section>

          <div className="two-col">
            <section className="panel">
              <h2>By leave type</h2>
              <ReportRows items={q.data.byType || []} />
            </section>

            <section className="panel">
              <h2>By department</h2>
              <ReportRows items={q.data.byDepartment || []} />
            </section>
          </div>
        </>
      )}
    </div>
  );
}

function ReportRows({ items }: { items: any[] }) {
  if (!items.length) return <EmptyState title="No data" />;

  return (
    <div className="simple-list">
      {items.map((x: any) => (
        <div className="simple-list-row" key={x._id}>
          <div>
            <b className="capitalize">{x._id || 'Unassigned'}</b>
            <span className="muted">{x.days} days {x.requests ? `&middot; ${x.requests} requests` : ''}</span>
          </div>
        </div>
      ))}
    </div>
  );
}