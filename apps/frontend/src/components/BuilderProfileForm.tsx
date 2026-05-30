import { useState } from "react";
import { SKILL_LABELS } from "./SkillBadge";

const ALL_SKILLS = [
  "FRONTEND", "BACKEND", "FULLSTACK", "MOBILE",
  "DESIGN", "PRODUCT", "MARKETING", "DEVOPS", "DATA",
];

const EXPERIENCE_LEVELS = [
  { value: "BEGINNER", label: "Beginner" },
  { value: "INTERMEDIATE", label: "Intermediate" },
  { value: "ADVANCED", label: "Advanced" },
  { value: "EXPERT", label: "Expert" },
];

const AVAILABILITIES = [
  { value: "FULL_TIME", label: "Full time" },
  { value: "PART_TIME", label: "Part time" },
  { value: "WEEKENDS", label: "Weekends only" },
  { value: "NOT_AVAILABLE", label: "Not available" },
];

type BuilderProfileInput = {
  skills: string[];
  experienceLevel: string;
  availability: string;
  bio?: string;
  links: string[];
};

type Initial = {
  skills?: string[];
  experienceLevel?: string;
  availability?: string;
  bio?: string | null;
  links?: string[];
};

type Props = {
  initial?: Initial;
  onSubmit: (input: BuilderProfileInput) => Promise<void>;
  loading: boolean;
};

export function BuilderProfileForm({ initial, onSubmit, loading }: Props) {
  const [skills, setSkills] = useState<string[]>(initial?.skills ?? []);
  const [experienceLevel, setExperienceLevel] = useState(
    initial?.experienceLevel ?? "BEGINNER"
  );
  const [availability, setAvailability] = useState(
    initial?.availability ?? "PART_TIME"
  );
  const [bio, setBio] = useState(initial?.bio ?? "");
  const [links, setLinks] = useState<string[]>(
    initial?.links?.length ? initial.links : [""]
  );
  const [error, setError] = useState<string | null>(null);

  function toggleSkill(skill: string) {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  }

  function handleLinkChange(i: number, value: string) {
    setLinks((prev) => prev.map((l, idx) => (idx === i ? value : l)));
  }

  function addLink() {
    if (links.length < 5) setLinks((prev) => [...prev, ""]);
  }

  function removeLink(i: number) {
    setLinks((prev) => prev.filter((_, idx) => idx !== i));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (skills.length === 0) {
      setError("Select at least one skill.");
      return;
    }

    const validLinks = links.map((l) => l.trim()).filter(Boolean);
    for (const l of validLinks) {
      if (!/^https?:\/\//.test(l)) {
        setError("Links must start with https:// or http://");
        return;
      }
    }

    if (bio.length > 500) {
      setError("Bio must be 500 characters or less.");
      return;
    }

    try {
      await onSubmit({
        skills,
        experienceLevel,
        availability,
        bio: bio.trim() || undefined,
        links: validLinks,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save profile");
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="builder-profile-form">
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="form-field">
        <label className="form-label">
          Skills <span className="form-label-hint">(select all that apply)</span>
        </label>
        <div className="skills-pill-group">
          {ALL_SKILLS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => toggleSkill(s)}
              className={`skill-pill${skills.includes(s) ? " skill-pill--selected" : ""}`}
              aria-pressed={skills.includes(s)}
            >
              {SKILL_LABELS[s] ?? s}
            </button>
          ))}
        </div>
      </div>

      <div className="form-field">
        <label className="form-label">Experience level</label>
        <select
          className="form-input"
          value={experienceLevel}
          onChange={(e) => setExperienceLevel(e.target.value)}
        >
          {EXPERIENCE_LEVELS.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label className="form-label">Availability</label>
        <select
          className="form-input"
          value={availability}
          onChange={(e) => setAvailability(e.target.value)}
        >
          {AVAILABILITIES.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="form-field">
        <label className="form-label">
          Builder bio{" "}
          <span className="form-label-hint">(optional, max 500 chars)</span>
        </label>
        <textarea
          className="form-textarea"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={3}
          maxLength={500}
          placeholder="What you're building, your background, what you're looking for in a team..."
        />
        <span className="char-counter">{bio.length}/500</span>
      </div>

      <div className="form-field">
        <label className="form-label">
          Links{" "}
          <span className="form-label-hint">(up to 5, must start with https://)</span>
        </label>
        <div className="builder-links-list">
          {links.map((link, i) => (
            <div key={i} className="builder-link-row">
              <input
                className="form-input"
                value={link}
                onChange={(e) => handleLinkChange(i, e.target.value)}
                placeholder="https://..."
                type="url"
              />
              <button
                type="button"
                className="btn-ghost btn-sm"
                onClick={() => removeLink(i)}
                aria-label="Remove link"
              >
                ✕
              </button>
            </div>
          ))}
          {links.length < 5 && (
            <button type="button" className="btn-ghost btn-sm" onClick={addLink}>
              + Add link
            </button>
          )}
        </div>
      </div>

      <div className="idea-form-actions">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Saving…" : "Save builder profile"}
        </button>
      </div>
    </form>
  );
}
