import { Link } from "react-router-dom";
import { SkillBadge } from "./SkillBadge";

type BuilderProfile = {
  userId: string;
  skills: string[];
  experienceLevel: string;
  availability: string;
  bio?: string | null;
  links: string[];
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

type Props = {
  profile: BuilderProfile;
  showUser?: boolean;
};

export function BuilderProfileCard({ profile, showUser = false }: Props) {
  return (
    <div className="builder-profile-card">
      {showUser && profile.user && (
        <div className="builder-card-user">
          <Link to={`/profile/${profile.user.id}`} className="builder-card-name">
            {profile.user.displayName}
          </Link>
          {profile.user.bio && (
            <p className="builder-card-user-bio">{profile.user.bio}</p>
          )}
        </div>
      )}

      <div className="builder-card-meta">
        <span className="builder-meta-item">
          {EXPERIENCE_LABELS[profile.experienceLevel] ?? profile.experienceLevel}
        </span>
        <span className="builder-meta-sep">·</span>
        <span className={`builder-availability builder-availability--${profile.availability.toLowerCase()}`}>
          {AVAILABILITY_LABELS[profile.availability] ?? profile.availability}
        </span>
      </div>

      {profile.skills.length > 0 && (
        <div className="builder-card-skills">
          {profile.skills.map((s) => (
            <SkillBadge key={s} skill={s} />
          ))}
        </div>
      )}

      {profile.bio && <p className="builder-card-bio">{profile.bio}</p>}

      {profile.links.length > 0 && (
        <ul className="builder-card-links">
          {profile.links.map((link, i) => (
            <li key={i}>
              <a
                href={link}
                target="_blank"
                rel="noopener noreferrer"
                className="builder-card-link"
              >
                {link.replace(/^https?:\/\//, "")}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
