import "./ActivityFeedItem.css";
import { Link } from "react-router-dom";
import { MilestoneTypeBadge, UpdateType } from "./MilestoneTypeBadge";
import { ProjectStatusBadge } from "./ProjectStatusBadge";

type FeedEntry = {
  update: {
    id: string;
    projectId: string;
    type: UpdateType;
    title: string;
    body: string;
    createdAt: string;
    author?: { id: string; displayName: string } | null;
  };
  project: {
    id: string;
    title: string;
    status: string;
  };
};

function formatDate(iso: string) {
  const d = new Date(iso);
  const now = Date.now();
  const diff = now - d.getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

const BODY_LIMIT = 160;

export function ActivityFeedItem({ update, project }: FeedEntry) {
  const truncated = update.body.length > BODY_LIMIT
    ? update.body.slice(0, BODY_LIMIT).trimEnd() + "…"
    : update.body;

  return (
    <Link to={`/projects/${project.id}/updates/${update.id}`} className="activity-feed-item">
      <div className="activity-feed-project-row">
        <ProjectStatusBadge status={project.status} />
        <span className="activity-feed-project-name">{project.title}</span>
        <span className="activity-feed-dot">·</span>
        <span>{formatDate(update.createdAt)}</span>
      </div>

      <div className="activity-feed-update-header">
        <MilestoneTypeBadge type={update.type} />
        <h4 className="activity-feed-update-title">{update.title}</h4>
      </div>

      <p className="activity-feed-update-body">{truncated}</p>

      {update.author && (
        <div className="activity-feed-meta">
          <span>by {update.author.displayName}</span>
        </div>
      )}
    </Link>
  );
}

export type { FeedEntry };
