import "./BuilderCard.css";
import { Link } from "react-router-dom";
import { Avatar } from "./Avatar";
import { Marked } from "./Marked";
import { SkillBadge } from "./SkillBadge";

export type BuilderProfile = {
  userId: string;
  skills: string[];
  experienceLevel: string;
  availability: string;
  bio?: string | null;
  links: string[];
  lookingFor?: string[];
  focusAreas?: string[];
  timezone?: string | null;
  user?: { id: string; displayName: string; bio?: string | null } | null;
};

export const EXPERIENCE_LABELS: Record<string, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
  EXPERT: "Expert",
};

export const AVAILABILITY_LABELS: Record<string, string> = {
  FULL_TIME: "Full time",
  PART_TIME: "Part time",
  WEEKENDS: "Weekends only",
  NOT_AVAILABLE: "Not available",
};

export const LOOKING_FOR_LABELS: Record<string, string> = {
  CO_FOUNDER: "Co-founder",
  CONTRACTOR: "Contractor",
  SIDE_PROJECT: "Side project",
  OPEN_SOURCE: "Open source",
};

export type ListedBuilder = BuilderProfile & { projects: { id: string; title: string; status: string }[] };

/** A person in the builders list, with what they are building here. */
export function BuilderCard({ builder, query }: { builder: ListedBuilder; query?: string }) {
  const name = builder.user?.displayName ?? "Builder";
  const bio = builder.bio ?? builder.user?.bio;
  const project = builder.projects.find((p) => p.status !== "ABANDONED");
  return (
    <article className="builder-card">
      <div className="builder-card-top">
        <Avatar name={name} size="xl" />
        <div>
          <h2><Link to={`/profile/${builder.userId}`}><Marked text={name} query={query} /></Link></h2>
          <p className="builder-card-when">
            <span className={`builder-availability builder-availability--${builder.availability.toLowerCase()}`}>{AVAILABILITY_LABELS[builder.availability] ?? builder.availability}</span>
            <span>{EXPERIENCE_LABELS[builder.experienceLevel] ?? builder.experienceLevel}</span>
          </p>
        </div>
      </div>
      {bio && <p className="builder-card-about"><Marked text={bio} query={query} /></p>}
      <div className="builder-card-skills">{builder.skills.map((s) => <SkillBadge key={s} skill={s} />)}</div>
      <div className="builder-card-foot">
        {project ? (
          <Link to={`/projects/${project.id}`} className="builder-card-project">
            <Avatar name={project.title} square />
            <span><small>{project.status === "COMPLETED" ? "Built" : "Building"}</small>{project.title}</span>
          </Link>
        ) : (
          <p>No project here yet</p>
        )}
        {builder.links[0] && (
          <a href={builder.links[0]} target="_blank" rel="noopener noreferrer" className="builder-card-site">
            {builder.links[0].replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")}
          </a>
        )}
      </div>
    </article>
  );
}

export function BuilderCardSkeleton() {
  return (
    <div className="builder-card" aria-hidden="true">
      <div className="skeleton skel-line skel-line--lg skel-line--w-60" />
      <div className="skeleton skel-line skel-line--w-30" />
      <div className="skeleton skel-line skel-line--w-full" />
      <div className="skeleton skel-line skel-line--w-75" />
    </div>
  );
}
