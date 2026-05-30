type UpdateType = "GENERIC" | "MILESTONE_DAY1" | "MILESTONE_MVP" | "MILESTONE_LAUNCH" | "MILESTONE_OTHER";

const CONFIG: Record<UpdateType, { label: string; emoji: string; cls: string }> = {
  GENERIC:           { label: "Update",    emoji: "💬", cls: "milestone-badge--generic" },
  MILESTONE_DAY1:    { label: "Day 1",     emoji: "🚀", cls: "milestone-badge--day1" },
  MILESTONE_MVP:     { label: "MVP",       emoji: "🛠️", cls: "milestone-badge--mvp" },
  MILESTONE_LAUNCH:  { label: "Launch",    emoji: "🎉", cls: "milestone-badge--launch" },
  MILESTONE_OTHER:   { label: "Milestone", emoji: "📌", cls: "milestone-badge--other" },
};

export function MilestoneTypeBadge({ type }: { type: UpdateType }) {
  const { label, emoji, cls } = CONFIG[type] ?? CONFIG.GENERIC;
  return (
    <span className={`milestone-badge ${cls}`}>
      {emoji} {label}
    </span>
  );
}

export type { UpdateType };
