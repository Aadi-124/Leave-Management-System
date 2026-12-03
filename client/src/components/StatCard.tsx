import type { LucideIcon } from 'lucide-react';

interface Props {
  label: string;
  value: string | number;
  note?: string;
  icon: LucideIcon;
}

export default function StatCard({ label, value, note, icon: Icon }: Props) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span className="stat-label">{label}</span>
        <span className="stat-icon"><Icon size={20} /></span>
      </div>
      <div className="stat-value">{value}</div>
      {note && <small className="stat-note">{note}</small>}
    </article>
  );
}