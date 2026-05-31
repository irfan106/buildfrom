import "./ActivityFeedItem.css";
import { Link } from "react-router-dom";
import { MilestoneTypeBadge, UpdateType } from "./MilestoneTypeBadge";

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

const TYPE_ACCENT: Record<UpdateType, string> = {
  GENERIC:          "feed-item--generic",
  MILESTONE_DAY1:   "feed-item--day1",
  MILESTONE_MVP:    "feed-item--mvp",
  MILESTONE_LAUNCH: "feed-item--launch",
  MILESTONE_OTHER:  "feed-item--other",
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

const BODY_LIMIT = 180;

export function ActivityFeedItem({ update, project }: FeedEntry) {
  const truncated = update.body.length > BODY_LIMIT
    ? update.body.slice(0, BODY_LIMIT).trimEnd() + "…"
    : update.body;

  const accentClass = TYPE_ACCENT[update.type] ?? TYPE_ACCENT.GENERIC;

  return (
    <Link
      to={`/projects/${project.id}/updates/${update.id}`}
      className={`activity-feed-item ${accentClass}`}
    >
      {/* Project meta row */}
      <div className="feed-item-project-row">
        <span className="feed-item-project-name">{project.title}</span>
        <span className="feed-item-sep">·</span>
        <span className="feed-item-date">{formatDate(update.createdAt)}</span>
      </div>

      {/* Update content */}
      <div className="feed-item-body">
        <div className="feed-item-type-row">
          <MilestoneTypeBadge type={update.type} />
        </div>
        <h3 className="feed-item-title">{update.title}</h3>
        <p className="feed-item-excerpt">{truncated}</p>
      </div>

      {/* Footer */}
      {update.author && (
        <div className="feed-item-footer">
          <span className="feed-item-author-avatar">
            {update.author.displayName[0]?.toUpperCase() ?? "?"}
          </span>
          <span className="feed-item-author-name">{update.author.displayName}</span>
        </div>
      )}
    </Link>
  );
}

export type { FeedEntry };
