export type UpdateType = "GENERIC" | "MILESTONE_DAY1" | "MILESTONE_MVP" | "MILESTONE_LAUNCH" | "MILESTONE_OTHER";

const CONFIG: Record<UpdateType, { label: string; cls: string }> = {
  GENERIC:          { label: "Update",    cls: "milestone-badge--generic" },
  MILESTONE_DAY1:   { label: "Day 1",     cls: "milestone-badge--day1" },
  MILESTONE_MVP:    { label: "MVP",       cls: "milestone-badge--mvp" },
  MILESTONE_LAUNCH: { label: "Launch",    cls: "milestone-badge--launch" },
  MILESTONE_OTHER:  { label: "Milestone", cls: "milestone-badge--other" },
};

export const UPDATE_TYPE_OPTIONS = (Object.keys(CONFIG) as UpdateType[]).map((value) => ({ value, label: CONFIG[value].label }));

export function MilestoneTypeBadge({ type }: { type: UpdateType }) {
  const { label, cls } = CONFIG[type] ?? CONFIG.GENERIC;
  return <span className={`milestone-badge ${cls}`}>{label}</span>;
}
