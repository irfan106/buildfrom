import { ClaimIdeaButton } from "./ClaimIdeaButton";

export type Idea = {
  id: string;
  problemId: string;
  userId: string;
  title: string;
  description: string;
  link?: string | null;
  voteCount: number;
  hasVoted: boolean;
  isBestIdea: boolean;
  projectId?: string | null;
  isClaimed: boolean;
  project?: {
    id: string;
    status: string;
    builder?: { id: string; displayName: string } | null;
  } | null;
  createdAt: string;
  author?: { id: string; displayName: string } | null;
};

type IdeaCardProps = {
  idea: Idea;
  onVote?: (ideaId: string) => Promise<void>;
  onMarkBest?: (ideaId: string | null) => Promise<void>;
  isOwner?: boolean;
  isLoggedIn?: boolean;
};

export function IdeaCard({ idea, onVote, onMarkBest, isOwner, isLoggedIn }: IdeaCardProps) {
  const displayName = idea.author?.displayName ?? "Anonymous";
  const claimedByName = idea.project?.builder?.displayName ?? null;
  const projectId = idea.project?.id ?? idea.projectId ?? null;

  return (
    <div className={`idea-card${idea.isBestIdea ? " idea-card--best" : ""}`}>
      {idea.isBestIdea && <span className="idea-best-badge">Best Idea</span>}

      <h4 className="idea-title">{idea.title}</h4>
      <p className="idea-description">{idea.description}</p>

      {idea.link && (
        <a
          href={idea.link}
          target="_blank"
          rel="noopener noreferrer"
          className="idea-link"
        >
          {idea.link}
        </a>
      )}

      <div className="idea-footer">
        <div className="idea-meta">
          <span className="idea-author">{displayName}</span>
          <span className="idea-date">{new Date(idea.createdAt).toLocaleDateString()}</span>
        </div>

        <div className="idea-actions">
          <ClaimIdeaButton
            ideaId={idea.id}
            problemId={idea.problemId}
            isClaimed={idea.isClaimed}
            claimedByName={claimedByName}
            projectId={projectId}
            isLoggedIn={!!isLoggedIn}
          />

          {isOwner && onMarkBest && (
            <button
              className="idea-best-btn"
              onClick={() => onMarkBest(idea.isBestIdea ? null : idea.id)}
              aria-label={idea.isBestIdea ? "Unmark as best idea" : "Mark as best idea"}
            >
              {idea.isBestIdea ? "★ Best" : "☆ Mark best"}
            </button>
          )}
          <button
            className={`idea-vote-btn${idea.hasVoted ? " idea-vote-btn--voted" : ""}`}
            onClick={() => isLoggedIn && onVote?.(idea.id)}
            disabled={!isLoggedIn}
            aria-label={idea.hasVoted ? `Remove vote (${idea.voteCount})` : `Vote for this idea (${idea.voteCount})`}
            title={!isLoggedIn ? "Sign in to vote" : undefined}
          >
            <svg width="9" height="9" viewBox="0 0 12 12" fill="currentColor" aria-hidden="true">
              <path d="M6 1L11.196 9.5H0.804L6 1Z"/>
            </svg>
            {idea.voteCount}
          </button>
        </div>
      </div>
    </div>
  );
}
