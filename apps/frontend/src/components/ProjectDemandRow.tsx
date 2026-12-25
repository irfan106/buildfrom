import "./ProblemDemandRow.css";
import "./ProjectDemandRow.css";
import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { hueClass, relativeTime } from "../lib/format";
import { Avatar } from "./Avatar";
import { Marked } from "./Marked";
import { ProjectStatusBadge } from "./ProjectStatusBadge";
import { getScoreTier } from "./ValidationScoreBadge";

export type TopProject = {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
  lastUpdateAt: string | null;
  validationScore: number;
  scoreBreakdown: { voteScore: number; waitlistScore: number; engagementScore: number };
  waitlistCount: number;
  payIntentCount: number;
  followerCount: number;
  updateCount: number;
  problem?: { id: string; title: string; description: string; category: string | null; validationCount: number } | null;
  idea?: { id: string; title: string; description: string; voteCount: number; author?: { id: string; displayName: string } | null } | null;
  builder?: { id: string; displayName: string } | null;
};

/** Each track is as long as its share of the score. The gaps leave room for round ends. */
const PARTS = [
  { key: "waitlistScore", label: "Waitlist", points: 50, from: 0, to: 48.6 },
  { key: "voteScore", label: "Votes", points: 30, from: 52, to: 78.6 },
  { key: "engagementScore", label: "Activity", points: 20, from: 82, to: 100 },
] as const;

/** The score as one bar in three parts, so you can see what earned it. */
export function ScoreParts({ breakdown }: { breakdown: TopProject["scoreBreakdown"] }) {
  return (
    <div className="score-parts">
      <svg className="meter" viewBox="0 0 100 1" preserveAspectRatio="none" aria-hidden="true">
        {PARTS.map((p) => (
          <g key={p.key} className={`score-part--${p.key}`}>
            <line className="meter-track" x1={p.from} x2={p.to} y1=".5" y2=".5" />
            {breakdown[p.key] > 0 && <line x1={p.from} x2={p.from + ((p.to - p.from) * breakdown[p.key]) / 100} y1=".5" y2=".5" />}
          </g>
        ))}
      </svg>
      <ul>
        {PARTS.map((p) => (
          <li key={p.key}>
            {p.label}
            <span className="sr-only">: {Math.round((breakdown[p.key] * p.points) / 100)} of {p.points} points</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

type Props = { project: TopProject; /** Searched words, marked in the text */ query?: string; /** Facts and buttons for the person looking */ foot?: ReactNode };

/** A project with the demand for it drawn beside it. */
export function ProjectDemandRow({ project, query, foot }: Props) {
  const facts = [
    [project.waitlistCount, "on the waitlist"],
    [project.payIntentCount, "would pay"],
    [project.followerCount, "following"],
  ].filter(([count]) => count) as [number, string][];

  return (
    <article className="demand-row demand-row--project">
      <div className="demand-row-body">
        <div className="project-demand-head">
          <Avatar name={project.title} size="lg" square />
          <div>
            <h2><Link to={`/projects/${project.id}`}><Marked text={project.title} query={query} /></Link></h2>
            <p className="demand-row-meta">
              {project.builder && <span>By {project.builder.displayName}</span>}
              <span>{project.lastUpdateAt ? `Updated ${relativeTime(project.lastUpdateAt)}` : `Started ${relativeTime(project.createdAt)}`}</span>
              {project.status !== "ACTIVE" && <ProjectStatusBadge status={project.status} />}
            </p>
          </div>
        </div>
        <p className="demand-row-desc"><Marked text={project.description} query={query} /></p>
        {project.problem && (
          <p className="project-demand-problem">
            Fixes <Link to={`/problems/${project.problem.id}`} className={`cat ${hueClass(project.problem.category ?? "other")}`}>{project.problem.title}</Link>
          </p>
        )}
        {foot && <div className="project-demand-foot">{foot}</div>}
      </div>
      <div className="demand-row-votes">
        <p><strong>{project.validationScore}</strong> {getScoreTier(project.validationScore).label}</p>
        <ScoreParts breakdown={project.scoreBreakdown} />
        <ul className="project-demand-facts">
          {facts.length === 0 && <li>Nobody on the waitlist yet</li>}
          {facts.map(([count, label]) => <li key={label}><b>{count.toLocaleString("en-US")}</b> {label}</li>)}
        </ul>
      </div>
    </article>
  );
}

export function ProjectDemandSkeleton({ rows = 4 }: { rows?: number }) {
  return (
    <div className="problem-list" aria-label="Loading projects" aria-busy="true">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="demand-row demand-row--project" aria-hidden="true">
          <div className="problem-row-skel">
            <div className="skeleton skel-line skel-line--lg skel-line--w-60" />
            <div className="skeleton skel-line skel-line--w-30" />
            <div className="skeleton skel-line skel-line--w-full" />
            <div className="skeleton skel-line skel-line--w-75" />
          </div>
          <div className="demand-row-votes">
            <div className="skeleton demand-row-skel-count" />
            <div className="skeleton skel-line skel-line--w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}
