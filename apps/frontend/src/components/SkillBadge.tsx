export const SKILL_LABELS: Record<string, string> = {
  FRONTEND: "Frontend",
  BACKEND: "Backend",
  FULLSTACK: "Full Stack",
  MOBILE: "Mobile",
  DESIGN: "Design",
  PRODUCT: "Product",
  MARKETING: "Marketing",
  DEVOPS: "DevOps",
  DATA: "Data",
};

export function SkillBadge({ skill }: { skill: string }) {
  return (
    <span className={`skill-badge skill-badge--${skill.toLowerCase()}`}>
      {SKILL_LABELS[skill] ?? skill}
    </span>
  );
}
