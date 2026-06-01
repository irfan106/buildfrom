import "./ProfilePage.css";
import "../styles/detail-page.css";
import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { ProblemCard } from "../components/ProblemCard";
import { BuilderProfileCard } from "../components/BuilderProfileCard";
import { EmptyState } from "../components/EmptyState";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { GET_USER, GET_ME } from "../graphql/queries";
import { UPDATE_USER_PROFILE } from "../graphql/mutations";
import { Button } from "../components/Button";

const AVAILABILITY_LABELS: Record<string, string> = {
  FULL_TIME:     "Full time",
  PART_TIME:     "Part time",
  WEEKENDS:      "Weekends only",
  NOT_AVAILABLE: "Not available",
};

type BuilderProfileShape = {
  userId: string;
  skills: string[];
  experienceLevel: string;
  availability: string;
  bio?: string | null;
  links: string[];
};

type UserShape = {
  id: string;
  displayName: string;
  bio?: string | null;
  email: string;
  location?: string | null;
  website?: string | null;
  github?: string | null;
  twitter?: string | null;
  createdAt: string;
  problemsPosted: Parameters<typeof ProblemCard>[0]["problem"][];
  builderProfile?: BuilderProfileShape | null;
};

function memberSince(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function normalizeHandle(raw: string) {
  return raw.replace(/^@/, "");
}

function normalizeUrl(raw: string) {
  if (!raw) return raw;
  return raw.startsWith("http") ? raw : `https://${raw}`;
}

export function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuth();
  const isOwnProfile = currentUser?.uid === id;

  const { data, loading } = useQuery(isOwnProfile ? GET_ME : GET_USER, {
    variables: isOwnProfile ? {} : { id },
  });

  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio]               = useState("");
  const [location, setLocation]     = useState("");
  const [website, setWebsite]       = useState("");
  const [github, setGithub]         = useState("");
  const [twitter, setTwitter]       = useState("");

  const { showToast } = useToast();

  const [updateProfile, { loading: saving }] = useMutation(UPDATE_USER_PROFILE, {
    refetchQueries: [{ query: GET_ME }],
  });

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="page-shell" style={{ paddingTop: "calc(var(--nav-h) + var(--sp-8))" }}>
          <div style={{ display: "flex", gap: "var(--sp-5)", alignItems: "flex-start", marginBottom: "var(--sp-8)" }}>
            <div className="skeleton" style={{ width: 72, height: 72, borderRadius: "50%", flexShrink: 0 }} />
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
              <div className="skeleton skel-line skel-line--lg" style={{ width: "40%" }} />
              <div className="skeleton skel-line" style={{ width: "25%" }} />
              <div className="skeleton skel-line" style={{ width: "60%" }} />
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="skeleton-card">
                <div className="skeleton skel-line skel-line--lg skel-line--w-60" />
                <div className="skeleton skel-line skel-line--w-full" />
                <div className="skeleton skel-line skel-line--w-75" />
              </div>
            ))}
          </div>
        </div>
      </>
    );
  }

  type UserData = { me?: UserShape; user?: UserShape };
  const user = (data as UserData)?.me ?? (data as UserData)?.user;

  if (!user) {
    return (
      <>
        <Navbar />
        <div className="page-shell">
          <EmptyState icon="👤" title="User not found" description="This profile could not be loaded." />
        </div>
      </>
    );
  }

  function startEdit() {
    setDisplayName(user!.displayName);
    setBio(user!.bio ?? "");
    setLocation(user!.location ?? "");
    setWebsite(user!.website ?? "");
    setGithub(user!.github ?? "");
    setTwitter(user!.twitter ?? "");
    setEditing(true);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await updateProfile({
        variables: {
          displayName: displayName.trim() || undefined,
          bio:         bio.trim()         || undefined,
          location:    location.trim()    || undefined,
          website:     website.trim()     || undefined,
          github:      normalizeHandle(github.trim()) || undefined,
          twitter:     normalizeHandle(twitter.trim()) || undefined,
        },
      });
      showToast("Profile updated", "success");
      setEditing(false);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to update profile", "error");
    }
  }

  const initials      = user.displayName.slice(0, 2).toUpperCase();
  const problemCount  = user.problemsPosted?.length ?? 0;
  const hasLinks      = user.website || user.github || user.twitter;

  return (
    <>
      <Navbar />
      <div className="page-shell">

        {editing ? (
          /* ── Edit card ─────────────────────────────── */
          <div className="profile-edit-card">
            <div className="profile-edit-card-header">
              <h2 className="profile-edit-card-title">Edit profile</h2>
            </div>

            <form onSubmit={saveEdit} className="profile-edit-form">
              <div className="profile-edit-row">
                <div className="form-field">
                  <label className="form-label">Display name</label>
                  <input
                    className="form-input"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Your name"
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Location</label>
                  <input
                    className="form-input"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="City, Country"
                  />
                </div>
              </div>

              <div className="form-field">
                <label className="form-label">Bio</label>
                <textarea
                  className="form-textarea"
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="A short bio — what you build, what you care about..."
                />
              </div>

              <div className="profile-edit-row">
                <div className="form-field">
                  <label className="form-label">Website</label>
                  <input
                    className="form-input"
                    type="url"
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://yoursite.com"
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">GitHub username</label>
                  <input
                    className="form-input"
                    value={github}
                    onChange={(e) => setGithub(e.target.value)}
                    placeholder="username"
                  />
                </div>
              </div>

              <div className="form-field profile-edit-field--half">
                <label className="form-label">Twitter / X handle</label>
                <input
                  className="form-input"
                  value={twitter}
                  onChange={(e) => setTwitter(e.target.value)}
                  placeholder="handle (no @)"
                />
              </div>

              <div className="profile-edit-actions">
                <Button type="submit" loading={saving}>
                  {saving ? "Saving…" : "Save profile"}
                </Button>
                <Button variant="outlined" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        ) : (
          /* ── Hero card ─────────────────────────────── */
          <article className="detail-hero profile-hero">
            <div className="profile-hero-inner">
              <div className="profile-avatar">{initials}</div>

              <div className="profile-info">
                <div className="profile-name-row">
                  <h1 className="profile-name">{user.displayName}</h1>
                  {user.builderProfile && (
                    <span className={`builder-availability builder-availability--${user.builderProfile.availability.toLowerCase()}`}>
                      {AVAILABILITY_LABELS[user.builderProfile.availability] ?? user.builderProfile.availability}
                    </span>
                  )}
                </div>

                {user.bio && <p className="profile-bio">{user.bio}</p>}

                <div className="profile-meta-row">
                  {user.location && (
                    <span className="profile-meta-item">
                      <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path d="M8 1.5A4.5 4.5 0 0 0 3.5 6c0 3 4.5 8.5 4.5 8.5S12.5 9 12.5 6A4.5 4.5 0 0 0 8 1.5zm0 6a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" fill="currentColor"/>
                      </svg>
                      {user.location}
                    </span>
                  )}
                  <span className="profile-meta-item profile-meta-item--muted">
                    Member since {memberSince(user.createdAt)}
                  </span>
                  <span className="profile-stat-chip">
                    {problemCount} problem{problemCount !== 1 ? "s" : ""} posted
                  </span>
                </div>

                {hasLinks && (
                  <div className="profile-links-row">
                    {user.website && (
                      <a
                        href={normalizeUrl(user.website)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="profile-link-chip"
                      >
                        <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                          <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.5"/>
                          <path d="M8 1.5c-1.5 2-2.5 4-2.5 6.5s1 4.5 2.5 6.5M8 1.5c1.5 2 2.5 4 2.5 6.5S9.5 12.5 8 14.5M1.5 8h13" stroke="currentColor" strokeWidth="1.5"/>
                        </svg>
                        {user.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}
                      </a>
                    )}
                    {user.github && (
                      <a
                        href={`https://github.com/${user.github}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="profile-link-chip"
                      >
                        <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                          <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/>
                        </svg>
                        {user.github}
                      </a>
                    )}
                    {user.twitter && (
                      <a
                        href={`https://twitter.com/${user.twitter}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="profile-link-chip"
                      >
                        <svg width="12" height="12" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                          <path d="M12.6.75h2.454l-5.36 6.142L16 15.25h-4.937l-3.867-5.07-4.425 5.07H.316l5.733-6.57L0 .75h5.063l3.495 4.633L12.601.75zm-.86 13.028h1.36L4.323 2.145H2.865z"/>
                        </svg>
                        @{user.twitter}
                      </a>
                    )}
                  </div>
                )}

                {isOwnProfile && (
                  <Button variant="outlined" size="sm" className="profile-edit-btn" onClick={startEdit}>
                    Edit profile
                  </Button>
                )}
              </div>
            </div>
          </article>
        )}

        {/* Two-column body */}
        <div className="detail-body">
          <div className="detail-main">
            <section aria-label="Problems posted">
              <div className="detail-section-head">
                <h2 className="detail-section-title">Problems posted</h2>
                <span className="detail-section-count">{problemCount}</span>
              </div>
              {problemCount === 0 ? (
                <EmptyState
                  icon="📝"
                  title="No problems posted yet"
                  description={isOwnProfile ? "Problems you post will appear here." : "This user hasn't posted any problems yet."}
                />
              ) : (
                <div className="problem-grid">
                  {user.problemsPosted?.map((p) => (
                    <ProblemCard key={p.id} problem={p} />
                  ))}
                </div>
              )}
            </section>
          </div>

          <aside className="detail-sidebar">
            <div className="detail-stat-card">
              <div className="profile-builder-head">
                <p className="detail-stat-card-title">Builder profile</p>
                {isOwnProfile && (
                  <Button variant="outlined" size="sm" to="/me/builder">
                    {user.builderProfile ? "Edit" : "Set up"}
                  </Button>
                )}
              </div>
              {user.builderProfile ? (
                <BuilderProfileCard profile={user.builderProfile} />
              ) : (
                <p className="profile-section-empty">
                  {isOwnProfile
                    ? "Set up your builder profile to show your skills and find collaborators."
                    : "This user hasn't set up a builder profile yet."}
                </p>
              )}
            </div>
          </aside>
        </div>

      </div>
      <Footer />
    </>
  );
}
