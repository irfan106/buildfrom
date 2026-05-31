import { useState } from "react";
import { SKILL_LABELS } from "./SkillBadge";
import { Button } from "./Button";

const ALL_SKILLS = [
  "FRONTEND", "BACKEND", "FULLSTACK", "MOBILE",
  "DESIGN", "PRODUCT", "MARKETING", "DEVOPS", "DATA",
];

const EXPERIENCE_OPTIONS = [
  { value: "BEGINNER", label: "Beginner", sub: "0–1 years" },
  { value: "INTERMEDIATE", label: "Intermediate", sub: "1–3 years" },
  { value: "ADVANCED", label: "Advanced", sub: "3–6 years" },
  { value: "EXPERT", label: "Expert", sub: "6+ years" },
];

const AVAILABILITY_OPTIONS = [
  { value: "FULL_TIME", label: "Full time", sub: "40+ hrs/week" },
  { value: "PART_TIME", label: "Part time", sub: "10–20 hrs/week" },
  { value: "WEEKENDS", label: "Weekends", sub: "Evenings & weekends" },
  { value: "NOT_AVAILABLE", label: "Not available", sub: "Just browsing" },
];

const LOOKING_FOR_OPTIONS = [
  { value: "CO_FOUNDER", label: "Co-founder", sub: "Equity-based" },
  { value: "CONTRACTOR", label: "Contractor", sub: "Paid work" },
  { value: "SIDE_PROJECT", label: "Side project", sub: "Low commitment" },
  { value: "OPEN_SOURCE", label: "Open source", sub: "Unpaid / community" },
];

const FOCUS_AREA_OPTIONS = [
  "SaaS", "Consumer Apps", "Developer Tools", "Productivity",
  "Community", "AI / ML", "Fintech", "Health", "Other",
];

type BuilderProfileInput = {
  skills: string[];
  experienceLevel: string;
  availability: string;
  bio?: string;
  links: string[];
  lookingFor: string[];
  focusAreas: string[];
  timezone?: string;
};

type Initial = {
  skills?: string[];
  experienceLevel?: string;
  availability?: string;
  bio?: string | null;
  links?: string[];
  lookingFor?: string[];
  focusAreas?: string[];
  timezone?: string | null;
};

type Props = {
  initial?: Initial;
  onSubmit: (input: BuilderProfileInput) => Promise<void>;
  loading: boolean;
};

export function BuilderProfileForm({ initial, onSubmit, loading }: Props) {
  const [skills, setSkills] = useState<string[]>(initial?.skills ?? []);
  const [experienceLevel, setExperienceLevel] = useState(initial?.experienceLevel ?? "INTERMEDIATE");
  const [availability, setAvailability] = useState(initial?.availability ?? "PART_TIME");
  const [lookingFor, setLookingFor] = useState<string[]>(initial?.lookingFor ?? []);
  const [focusAreas, setFocusAreas] = useState<string[]>(initial?.focusAreas ?? []);
  const [bio, setBio] = useState(initial?.bio ?? "");
  const [timezone, setTimezone] = useState(initial?.timezone ?? "");
  const [links, setLinks] = useState<string[]>(
    initial?.links?.length ? initial.links : [""]
  );
  const [error, setError] = useState<string | null>(null);

  function toggleSkill(skill: string) {
    setSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  }

  function toggleLookingFor(val: string) {
    setLookingFor((prev) =>
      prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]
    );
  }

  function toggleFocusArea(val: string) {
    setFocusAreas((prev) =>
      prev.includes(val) ? prev.filter((v) => v !== val) : [...prev, val]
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
        lookingFor,
        focusAreas,
        timezone: timezone.trim() || undefined,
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

      {/* Skills */}
      <div className="form-field">
        <label className="form-label">
          Skills <span className="form-required">*</span>
          <span className="form-label-hint"> — select all that apply</span>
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

      {/* Experience + Availability side-by-side */}
      <div className="builder-form-two-col">
        <div className="form-field">
          <label className="form-label">Experience level</label>
          <div className="option-pills">
            {EXPERIENCE_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`option-pill${experienceLevel === opt.value ? " active" : ""}`}
                onClick={() => setExperienceLevel(opt.value)}
              >
                <span className="option-pill-label">{opt.label}</span>
                <span className="option-pill-sub">{opt.sub}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="form-field">
          <label className="form-label">Availability</label>
          <div className="option-pills">
            {AVAILABILITY_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                className={`option-pill${availability === opt.value ? " active" : ""}`}
                onClick={() => setAvailability(opt.value)}
              >
                <span className="option-pill-label">{opt.label}</span>
                <span className="option-pill-sub">{opt.sub}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Looking for */}
      <div className="form-field">
        <label className="form-label">
          What kind of collaboration are you open to?
          <span className="form-label-hint"> — select all that apply</span>
        </label>
        <div className="builder-form-two-col builder-form-two-col--pills">
          {LOOKING_FOR_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`option-pill${lookingFor.includes(opt.value) ? " active" : ""}`}
              onClick={() => toggleLookingFor(opt.value)}
            >
              <span className="option-pill-label">{opt.label}</span>
              <span className="option-pill-sub">{opt.sub}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Focus areas */}
      <div className="form-field">
        <label className="form-label">
          Problem domains you're interested in
          <span className="form-label-hint"> — optional</span>
        </label>
        <div className="category-pills">
          {FOCUS_AREA_OPTIONS.map((area) => (
            <button
              key={area}
              type="button"
              className={`category-pill${focusAreas.includes(area) ? " active" : ""}`}
              onClick={() => toggleFocusArea(area)}
            >
              {area}
            </button>
          ))}
        </div>
      </div>

      {/* Bio */}
      <div className="form-field">
        <label className="form-label">
          About you <span className="form-label-hint"> — optional, max 500 chars</span>
        </label>
        <textarea
          className="form-textarea"
          value={bio}
          onChange={(e) => setBio(e.target.value)}
          rows={4}
          maxLength={500}
          placeholder="What you're building, your background, what kind of team you're looking for..."
        />
        <span className={`char-counter${bio.length > 480 ? " char-counter--over" : ""}`}>
          {bio.length}/500
        </span>
      </div>

      {/* Timezone */}
      <div className="form-field">
        <label className="form-label">
          Timezone / Location <span className="form-label-hint"> — optional</span>
        </label>
        <input
          className="form-input"
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
          placeholder="e.g. UTC+5:30, London, San Francisco"
        />
        <span className="form-hint">Helps collaborators know when you're available.</span>
      </div>

      {/* Links */}
      <div className="form-field">
        <label className="form-label">
          Links <span className="form-label-hint"> — up to 5 (GitHub, portfolio, LinkedIn…)</span>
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
              {links.length > 1 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeLink(i)}
                  aria-label="Remove link"
                >
                  ✕
                </Button>
              )}
            </div>
          ))}
          {links.length < 5 && (
            <Button variant="outlined" size="sm" onClick={addLink}>
              + Add link
            </Button>
          )}
        </div>
      </div>

      <Button type="submit" fullWidth loading={loading} className="builder-form-submit">
        {loading ? "Saving…" : "Save builder profile"}
      </Button>
    </form>
  );
}
