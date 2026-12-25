type Props = { status: string };

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  ACTIVE:    { label: "Active",    cls: "status-badge--active" },
  PAUSED:    { label: "Paused",    cls: "status-badge--paused" },
  COMPLETED: { label: "Completed", cls: "status-badge--completed" },
  ABANDONED: { label: "Abandoned", cls: "status-badge--abandoned" },
};

export const STATUS_LABELS = Object.fromEntries(Object.entries(STATUS_MAP).map(([value, { label }]) => [value, label]));

export function ProjectStatusBadge({ status }: Props) {
  const { label, cls } = STATUS_MAP[status] ?? { label: status, cls: "" };
  return <span className={`status-badge ${cls}`}>{label}</span>;
}
