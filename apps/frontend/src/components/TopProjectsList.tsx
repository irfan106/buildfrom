import { Link } from "react-router-dom";
import { ValidationScoreBadge } from "./ValidationScoreBadge";
import { ProjectStatusBadge } from "./ProjectStatusBadge";

export type TopProject = {
  id: string;
  title: string;
  status: string;
  validationScore: number;
  waitlistCount: number;
  payIntentCount: number;
  problem?: { id: string; title: string } | null;
  builder?: { id: string; displayName: string } | null;
};

type Props = { projects: TopProject[] };

export function TopProjectsList({ projects }: Props) {
  if (projects.length === 0) {
    return (
      <p className="leaderboard-empty">No validated projects yet.</p>
    );
  }

  return (
    <div className="leaderboard">
      {projects.map((project, index) => {
        const rank = index + 1;
        const rankMod = rank <= 3 ? ` leaderboard-rank--${rank}` : "";
        const rowRankMod = rank <= 3 ? ` leaderboard-row--rank-${rank}` : "";
        return (
          <Link key={project.id} to={`/projects/${project.id}`} className={`leaderboard-row${rowRankMod}`}>
            <span className={`leaderboard-rank${rankMod}`} aria-label={`Rank ${rank}`}>
              {rank}
            </span>

            <div className="leaderboard-body">
              <div className="leaderboard-title-row">
                <span className="leaderboard-title">{project.title}</span>
                <ProjectStatusBadge status={project.status} />
              </div>
              {project.problem && (
                <span className="leaderboard-problem">↳ {project.problem.title}</span>
              )}
              {project.builder && (
                <span className="leaderboard-builder">by {project.builder.displayName}</span>
              )}
            </div>

            <div className="leaderboard-stats">
              <ValidationScoreBadge score={project.validationScore} />
              {project.waitlistCount > 0 && (
                <span className="leaderboard-waitlist">{project.waitlistCount} waiting</span>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
