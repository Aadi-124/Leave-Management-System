import { Inbox } from 'lucide-react';

interface Props {
  title?: string;
  message?: string;
}

export default function EmptyState({ title = 'Nothing here yet', message = 'Your records will appear here when available.' }: Props) {
  return (
    <div className="empty-state">
      <Inbox size={48} />
      <b>{title}</b>
      <span>{message}</span>
    </div>
  );
}