import { useState } from "react";
import { BuilderCard, type BuilderProfile, type ListedBuilder } from "./BuilderCard";
import { Button } from "./Button";
import { Choices, toggled } from "./Choices";
import { CloseIcon } from "./CloseIcon";
import { SKILL_LABELS } from "./SkillBadge";

const SKILLS = ["FRONTEND", "BACKEND", "FULLSTACK", "MOBILE", "DESIGN", "PRODUCT", "MARKETING", "DEVOPS", "DATA"]
  .map((value) => ({ value, label: SKILL_LABELS[value] ?? value }));

const EXPERIENCE = [
  { value: "BEGINNER", label: "Beginner", sub: "Up to 1 year" },
  { value: "INTERMEDIATE", label: "Intermediate", sub: "1 to 3 years" },
  { value: "ADVANCED", label: "Advanced", sub: "3 to 6 years" },
  { value: "EXPERT", label: "Expert", sub: "Over 6 years" },
];

const AVAILABILITY = [
  { value: "FULL_TIME", label: "Full time", sub: "40 hours a week" },
  { value: "PART_TIME", label: "Part time", sub: "10 to 20 hours" },
  { value: "WEEKENDS", label: "Weekends", sub: "And evenings" },
  { value: "NOT_AVAILABLE", label: "Not available", sub: "Just looking" },
];

const LOOKING_FOR = [
  { value: "CO_FOUNDER", label: "Co-founder", sub: "Share equity, stay for the long run" },
  { value: "CONTRACTOR", label: "Contractor", sub: "Paid for agreed work" },
  { value: "SIDE_PROJECT", label: "Side project", sub: "Built in spare time" },
  { value: "OPEN_SOURCE", label: "Open source", sub: "In public, without pay" },
];

const FOCUS_AREAS = ["SaaS", "Consumer Apps", "Developer Tools", "Productivity", "Community", "AI / ML", "Fintech", "Health", "Other"]
  .map((value) => ({ value, label: value }));

const MAX_BIO = 500;
const MAX_LINKS = 5;

export type BuilderProfileInput = {
  skills: string[];
  experienceLevel: string;
  availability: string;
  bio?: string;
  links: string[];
  lookingFor: string[];
  focusAreas: string[];
  timezone?: string;
};

type Props = {
  initial?: BuilderProfile | null;
  /** The person as the builder list shows them, for the preview */
  person: { id: string; displayName: string; projects: ListedBuilder["projects"] };
  onSubmit: (input: BuilderProfileInput) => Promise<void>;
  loading: boolean;
};

export function BuilderProfileForm({ initial, person, onSubmit, loading }: Props) {
  const [skills, setSkills] = useState<string[]>(initial?.skills ?? []);
  const [experienceLevel, setExperienceLevel] = useState(initial?.experienceLevel ?? "INTERMEDIATE");
  const [availability, setAvailability] = useState(initial?.availability ?? "PART_TIME");
  const [lookingFor, setLookingFor] = useState<string[]>(initial?.lookingFor ?? []);
  const [focusAreas, setFocusAreas] = useState<string[]>(initial?.focusAreas ?? []);
  const [bio, setBio] = useState(initial?.bio ?? "");
  const [timezone, setTimezone] = useState(initial?.timezone ?? "");
  const [links, setLinks] = useState<string[]>(initial?.links?.length ? initial.links : [""]);
  const [error, setError] = useState("");

  const filledLinks = links.map((l) => l.trim()).filter(Boolean);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (skills.length === 0) { setError("Pick at least one skill."); return; }
    if (filledLinks.some((l) => !/^https?:\/\//.test(l))) { setError("Links need to start with https://"); return; }
    try {
      await onSubmit({
        skills,
        experienceLevel,
        availability,
        bio: bio.trim() || undefined,
        links: filledLinks,
        lookingFor,
        focusAreas,
        timezone: timezone.trim() || undefined,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Your profile was not saved. Try again.");
    }
  }

  return (
    <div className="form-with-aside">
      <form onSubmit={handleSubmit} noValidate className="panel">
        <section className="form-section">
          <h2>What you do</h2>
          <Choices label="Skills" hint="pick all that fit" required options={SKILLS} selected={skills} onToggle={(v) => setSkills((s) => toggled(s, v))} />
          <Choices label="Experience" options={EXPERIENCE} selected={[experienceLevel]} onToggle={setExperienceLevel} />
        </section>

        <section className="form-section">
          <h2>How you want to work</h2>
          <Choices label="Time you have" options={AVAILABILITY} selected={[availability]} onToggle={setAvailability} />
          <Choices label="Open to" hint="pick all that fit" options={LOOKING_FOR} selected={lookingFor} onToggle={(v) => setLookingFor((s) => toggled(s, v))} />
          <Choices label="Interests" hint="optional" options={FOCUS_AREAS} selected={focusAreas} onToggle={(v) => setFocusAreas((s) => toggled(s, v))} />
        </section>

        <section className="form-section">
          <h2>About you</h2>
          <div className="form-field">
            <label className="form-label" htmlFor="builder-bio">In your words</label>
            <textarea id="builder-bio" className="form-textarea" value={bio} onChange={(e) => setBio(e.target.value)} rows={4} maxLength={MAX_BIO} placeholder="What you have built, and what you would like to build next" />
            <span className="char-counter">{bio.length}/{MAX_BIO}</span>
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="builder-timezone">City or timezone <span className="form-label-hint">optional</span></label>
            <input id="builder-timezone" className="form-input" value={timezone} onChange={(e) => setTimezone(e.target.value)} placeholder="London, or UTC+5:30" />
          </div>
          <div className="form-field">
            <span className="form-label" id="builder-links">Links <span className="form-label-hint">up to {MAX_LINKS}, the first one shows in the list</span></span>
            <div role="group" aria-labelledby="builder-links" className="builder-links-list">
              {links.map((link, i) => (
                <div key={i} className="builder-link-row">
                  <input className="form-input" type="url" aria-label={`Link ${i + 1}`} value={link} onChange={(e) => setLinks((prev) => prev.map((l, at) => (at === i ? e.target.value : l)))} placeholder="https://" />
                  {links.length > 1 && (
                    <Button variant="ghost" size="sm" onClick={() => setLinks((prev) => prev.filter((_, at) => at !== i))} aria-label={`Remove link ${i + 1}`}><CloseIcon /></Button>
                  )}
                </div>
              ))}
              {links.length < MAX_LINKS && <Button variant="outlined" size="sm" onClick={() => setLinks((prev) => [...prev, ""])}>Add a link</Button>}
            </div>
          </div>
        </section>

        <div className="form-end">
          {error && <p className="form-error" role="alert">{error}</p>}
          <Button type="submit" size="lg" loading={loading}>Save builder profile</Button>
        </div>
      </form>

      <aside className="form-aside">
        <div>
          <h2>How people see you</h2>
          {/* inert: a picture of the card, not something to click */}
          <div inert>
            <BuilderCard builder={{ userId: person.id, user: person, projects: person.projects, skills, experienceLevel, availability, bio: bio.trim() || null, links: filledLinks }} />
          </div>
        </div>
      </aside>
    </div>
  );
}
