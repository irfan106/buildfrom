import { useNavigate, Link } from "react-router-dom";
import { ReportButton } from "./ReportModal";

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

export function ProblemCard({ problem }: { problem: Problem }) {
  const navigate = useNavigate();

  return (
    <article
      className="lp-fcard"
      onClick={() => navigate(`/problems/${problem.id}`)}
    >
      <div className="lp-fcard-top">
        <span className="lp-fcard-tag">{problem.category ?? "General"}</span>
        <span className="lp-fcard-vote">
          <svg width="10" height="10" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
            <path d="M6 1L11.196 9.5H0.804L6 1Z"/>
          </svg>
          {problem.validationCount}
        </span>
      </div>
      <p className="lp-fcard-title">{problem.title}</p>
      <p className="lp-fcard-desc">{problem.description}</p>
      {problem.tags.length > 0 && (
        <div className="lp-fcard-tags" onClick={(e) => e.stopPropagation()}>
          {problem.tags.slice(0, 3).map((tag) => (
            <Link key={tag} to={`/t/${encodeURIComponent(tag)}`} className="lp-fcard-tag-pill">
              {tag}
            </Link>
          ))}
        </div>
      )}
      <div className="lp-fcard-footer">
        <span className="lp-fcard-comments">
          <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
            <path d="M10.5 1.5h-9a1 1 0 00-1 1v5a1 1 0 001 1H4L6 10.5 8 8.5h2.5a1 1 0 001-1v-5a1 1 0 00-1-1z"/>
          </svg>
          {problem.commentCount}
        </span>
        <span>{relativeTime(problem.createdAt)}</span>
        <span onClick={(e) => e.stopPropagation()}>
          <ReportButton targetType="PROBLEM" targetId={problem.id} />
        </span>
      </div>
    </article>
  );
}
