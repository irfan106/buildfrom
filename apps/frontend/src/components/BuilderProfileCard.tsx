import { Link } from "react-router-dom";
import { SkillBadge } from "./SkillBadge";

type BuilderProfile = {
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

const EXPERIENCE_LABELS: Record<string, string> = {
  BEGINNER: "Beginner",
  INTERMEDIATE: "Intermediate",
  ADVANCED: "Advanced",
  EXPERT: "Expert",
};

const AVAILABILITY_LABELS: Record<string, string> = {
  FULL_TIME: "Full time",
  PART_TIME: "Part time",
  WEEKENDS: "Weekends only",
  NOT_AVAILABLE: "Not available",
};

const LOOKING_FOR_LABELS: Record<string, string> = {
  CO_FOUNDER: "Co-founder",
  CONTRACTOR: "Contractor",
  SIDE_PROJECT: "Side project",
  OPEN_SOURCE: "Open source",
};

type Props = {
  profile: BuilderProfile;
  showUser?: boolean;
};

export function BuilderProfileCard({ profile, showUser = false }: Props) {
  const displayName = profile.user?.displayName ?? "Builder";
  const initial = displayName[0]?.toUpperCase() ?? "?";

  return (
    <div className="builder-profile-card">
      <div className="builder-card-header">
        {showUser && profile.user ? (
          <Link to={`/profile/${profile.user.id}`} className="builder-card-avatar" aria-hidden="true">
            {initial}
          </Link>
        ) : (
          <div className="builder-card-avatar">{initial}</div>
        )}
        <div className="builder-card-header-body">
          {showUser && profile.user ? (
            <Link to={`/profile/${profile.user.id}`} className="builder-card-name">
              {displayName}
            </Link>
          ) : (
            <span className="builder-card-name">{displayName}</span>
          )}
          <div className="builder-card-meta">
            <span className="builder-meta-item">
              {EXPERIENCE_LABELS[profile.experienceLevel] ?? profile.experienceLevel}
            </span>
            <span className="builder-meta-sep">·</span>
            <span className={`builder-availability builder-availability--${profile.availability.toLowerCase()}`}>
              {AVAILABILITY_LABELS[profile.availability] ?? profile.availability}
            </span>
            {profile.timezone && (
              <>
                <span className="builder-meta-sep">·</span>
                <span className="builder-meta-item builder-meta-timezone">{profile.timezone}</span>
              </>
            )}
          </div>
        </div>
      </div>

      {showUser && profile.user?.bio && (
        <p className="builder-card-user-bio">{profile.user.bio}</p>
      )}

      {profile.skills.length > 0 && (
        <div className="builder-card-skills">
          {profile.skills.map((s) => (
            <SkillBadge key={s} skill={s} />
          ))}
        </div>
      )}

      {profile.bio && <p className="builder-card-bio">{profile.bio}</p>}

      {profile.lookingFor && profile.lookingFor.length > 0 && (
        <div className="builder-card-looking-for">
          {profile.lookingFor.map((type) => (
            <span key={type} className="builder-looking-chip">
              {LOOKING_FOR_LABELS[type] ?? type}
            </span>
          ))}
        </div>
      )}

      {profile.links.length > 0 && (
        <ul className="builder-card-links">
          {profile.links.map((link, i) => (
            <li key={i}>
              <a href={link} target="_blank" rel="noopener noreferrer" className="builder-card-link">
                {link.replace(/^https?:\/\//, "")}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
