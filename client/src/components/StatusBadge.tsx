// Status shown to employees. Approved means confirmed; the other two are not confirmed yet.
const statusInfo: Record<string, { label: string; style: string }> = {
  approved: { label: "Approved", style: "approved" },
  in_progress: { label: "Pending approval", style: "pending" },
  planned: { label: "Planned (not confirmed)", style: "pending" },
  rejected: { label: "Rejected", style: "rejected" },
  cancelled: { label: "Cancelled", style: "cancelled" },
};

export function statusLabel(status: string): string {
  return statusInfo[status]?.label || status;
}

export default function StatusBadge({ status }: { status: string }) {
  const style = statusInfo[status]?.style || "pending";
  return <span className={`status status-${style}`}>{statusLabel(status)}</span>;
}
