import "./IdeaCard.css";
import { Link } from "react-router-dom";
import { shortDate } from "../lib/format";
import { Avatar } from "./Avatar";
import { ClaimIdeaButton } from "./ClaimIdeaButton";
import { CodeText } from "./CodeText";
import { SilkMeter } from "./SilkMeter";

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

type Props = {
  idea: Idea;
  /** Votes on the most voted idea, which the bar is measured against */
  most: number;
  onVote: (ideaId: string) => void;
  onMarkBest: (ideaId: string | null) => void;
  /** The person who posted the problem can pick the best idea */
  isOwner: boolean;
};

export function IdeaCard({ idea, most, onVote, onMarkBest, isOwner }: Props) {
  const name = idea.author?.displayName ?? "Anonymous";
  return (
    <article className="idea">
      <div className="idea-body">
        {idea.isBestIdea && <span className="idea-best-badge">Picked by the poster</span>}
        <h3>{idea.title}</h3>
        <p className="idea-text"><CodeText text={idea.description} /></p>
        {idea.link && <a href={idea.link} target="_blank" rel="noopener noreferrer" className="idea-link">{idea.link}</a>}
        <div className="idea-by">
          <Avatar name={name} size="sm" />
          {idea.author ? <Link to={`/profile/${idea.author.id}`}>{name}</Link> : <b>{name}</b>}
          <span>{shortDate(idea.createdAt)}</span>
          {isOwner && (
            <button type="button" className="text-btn" onClick={() => onMarkBest(idea.isBestIdea ? null : idea.id)}>
              {idea.isBestIdea ? "Take back your pick" : "Pick this one"}
            </button>
          )}
        </div>
      </div>
      <div className="idea-votes">
        <p><strong>{idea.voteCount.toLocaleString("en-US")}</strong> {idea.voteCount === 1 ? "vote" : "votes"}</p>
        <SilkMeter value={idea.voteCount} max={most} />
        <div className="idea-actions">
          <button
            type="button"
            className={`vote vote--wide vote--soft${idea.hasVoted ? " is-voted" : ""}`}
            onClick={() => onVote(idea.id)}
            aria-pressed={idea.hasVoted}
            aria-label={`Vote for ${idea.title}`}
          >
            <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true"><path d="M6 0.5L11.5 7.5H0.5z" /></svg>
            {idea.hasVoted ? "Voted" : "Vote"}
          </button>
          <ClaimIdeaButton
            ideaId={idea.id}
            problemId={idea.problemId}
            isClaimed={idea.isClaimed}
            claimedByName={idea.project?.builder?.displayName}
            projectId={idea.project?.id ?? idea.projectId}
          />
        </div>
      </div>
    </article>
  );
}
