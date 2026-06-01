import "./ProjectCard.css";
import { Link } from "react-router-dom";
import { ProjectStatusBadge } from "./ProjectStatusBadge";
import { ValidationScoreBadge } from "./ValidationScoreBadge";

type Project = {
  id: string;
  title: string;
  description: string;
  status: string;
  tags?: string[];
  createdAt: string;
  collaboratorIds: string[];
  updateCount?: number;
  lastUpdateAt?: string | null;
  problem?: { id: string; title: string } | null;
  idea?: { id: string; title: string } | null;
  builder?: { id: string; displayName: string } | null;
  validationScore?: number;
  waitlistCount?: number;
};

type Props = { project: Project; showBuilder?: boolean };

function relativeTime(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export function ProjectCard({ project, showBuilder = false }: Props) {
  const hasUpdates = typeof project.updateCount === "number";

  return (
    <Link to={`/projects/${project.id}`} className="project-card">
      <div className="project-card-header">
        <span className="project-card-title">{project.title}</span>
        <ProjectStatusBadge status={project.status} />
      </div>

      {project.problem && (
        <div className="project-card-problem">↳ {project.problem.title}</div>
      )}

      <p className="project-card-desc">{project.description}</p>

      {project.tags && project.tags.length > 0 && (
        <div className="project-card-tags">
          {project.tags.slice(0, 3).map((tag) => (
            <Link
              key={tag}
              to={`/t/${encodeURIComponent(tag)}`}
              className="project-card-tag-pill"
              onClick={(e) => e.stopPropagation()}
            >
              {tag}
            </Link>
          ))}
        </div>
      )}

      <div className="project-card-footer">
        <span>{project.collaboratorIds.length} collaborator{project.collaboratorIds.length !== 1 ? "s" : ""}</span>

        {hasUpdates && (
          <span className="project-card-updates">
            {project.updateCount} update{project.updateCount !== 1 ? "s" : ""}
            {project.lastUpdateAt && (
              <> · {relativeTime(project.lastUpdateAt)}</>
            )}
          </span>
        )}

        {showBuilder && project.builder && (
          <span>by {project.builder.displayName}</span>
        )}

        {typeof project.validationScore === "number" && project.validationScore > 0 && (
          <ValidationScoreBadge score={project.validationScore} />
        )}

        {typeof project.waitlistCount === "number" && project.waitlistCount > 0 && (
          <span className="project-card-waitlist">{project.waitlistCount} on waitlist</span>
        )}

        <span className="project-card-footer-date">
          {new Date(project.createdAt).toLocaleDateString()}
        </span>
      </div>
    </Link>
  );
}
