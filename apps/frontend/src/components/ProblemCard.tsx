import { useNavigate } from "react-router-dom";
import { useTilt } from "../hooks/useTilt";

type Problem = {
  id: string;
  title: string;
  description: string;
  category?: string | null;
  tags: string[];
  validationCount: number;
  commentCount: number;
  createdAt: string;
};

function relativeTime(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const CATEGORY_CLASSES: Record<string, string> = {
  SaaS: "",
  Validation: "tag-pill--cyan",
  Community: "tag-pill--success",
  Productivity: "tag-pill--warning",
};

export function ProblemCard({ problem }: { problem: Problem }) {
  const navigate = useNavigate();
  const tilt = useTilt(6); // 6 degrees max tilt

  return (
    <article 
      className="problem-card" 
      onClick={() => navigate(`/problems/${problem.id}`)}
      ref={tilt.ref}
      onMouseMove={tilt.onMouseMove}
      onMouseLeave={tilt.onMouseLeave}
    >
      <div className="problem-meta">
        {problem.category && (
          <span className={`tag-pill ${CATEGORY_CLASSES[problem.category] ?? ""}`}>
            {problem.category}
          </span>
        )}
        <span className="problem-meta-stat">
          🔥 {problem.validationCount}
        </span>
      </div>
      <h3>{problem.title}</h3>
      <p>{problem.description}</p>
      <div className="problem-footer">
        <span>💬 {problem.commentCount} comments</span>
        <span>{relativeTime(problem.createdAt)}</span>
      </div>
    </article>
  );
}
