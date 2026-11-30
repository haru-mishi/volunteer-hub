import { STATUS_LABEL, type ActivityStatus } from "../types/activity";

const color: Record<ActivityStatus, string> = {
  OPEN: "badge-success",
  FULL: "badge-warning",
  CLOSED: "badge-neutral",
};

export function StatusBadge({ status }: { status: ActivityStatus }) {
  return <span className={`badge ${color[status]}`}>{STATUS_LABEL[status]}</span>;
}
