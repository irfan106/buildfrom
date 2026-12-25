import "./ProfilePage.css";
import { Fragment, useState } from "react";
import { useParams } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import { Avatar } from "../components/Avatar";
import { AVAILABILITY_LABELS, EXPERIENCE_LABELS, LOOKING_FOR_LABELS, type BuilderProfile } from "../components/BuilderCard";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { Footer } from "../components/Footer";
import { ListSkeleton } from "../components/ListSkeleton";
import { Navbar } from "../components/Navbar";
import { ProblemDemandRow, type ProblemSummary } from "../components/ProblemDemandRow";
import { ProjectDemandRow, type TopProject } from "../components/ProjectDemandRow";
import { SkillBadge } from "../components/SkillBadge";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { UPDATE_USER_PROFILE } from "../graphql/mutations";
import { GET_ME, GET_TOP_VOTES, GET_USER, GET_USER_PROJECTS } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { plural } from "../lib/format";

type UserShape = {
  id: string;
  isHidden?: boolean | null;
  displayName: string;
  bio?: string | null;
  location?: string | null;
  website?: string | null;
  github?: string | null;
  twitter?: string | null;
  createdAt: string;
  problemsPosted: ProblemSummary[];
  builderProfile?: BuilderProfile | null;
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

function bareUrl(raw: string) {
  return raw.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");
}

/** What this person can build and when, beside their name. */
function BuilderFacts({ profile, isOwn }: { profile: BuilderProfile; isOwn: boolean }) {
  const facts = [
    ["Time", AVAILABILITY_LABELS[profile.availability] ?? profile.availability],
    ["Level", EXPERIENCE_LABELS[profile.experienceLevel] ?? profile.experienceLevel],
    ["Based in", profile.timezone],
    ["Open to", profile.lookingFor?.map((v) => LOOKING_FOR_LABELS[v] ?? v).join(", ")],
    ["Interests", profile.focusAreas?.join(", ")],
  ].filter(([, value]) => value) as [string, string][];
  return (
    <section className="profile-builder">
      <h2>As a builder</h2>
      <div className="builder-card-skills">{profile.skills.map((s) => <SkillBadge key={s} skill={s} />)}</div>
      <dl>{facts.map(([label, value]) => <Fragment key={label}><dt>{label}</dt><dd>{value}</dd></Fragment>)}</dl>
      {profile.links.length > 0 && (
        <ul className="profile-links">
          {profile.links.map((link) => <li key={link}><a href={link} target="_blank" rel="noopener noreferrer">{bareUrl(link)}</a></li>)}
        </ul>
      )}
      {isOwn && <Button variant="outlined" size="sm" to="/me/builder">Edit builder profile</Button>}
    </section>
  );
}

export function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuth();
  const isOwnProfile = currentUser?.uid === id;

  const { data, loading } = useQuery(isOwnProfile ? GET_ME : GET_USER, {
    variables: isOwnProfile ? {} : { id },
  });
  const { data: projectData } = useQuery<{ user: { projects: TopProject[] } | null }>(GET_USER_PROJECTS, { variables: { id } });
  const { data: top } = useQuery<{ problems: { validationCount: number }[] }>(GET_TOP_VOTES);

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

  type UserData = { me?: UserShape; user?: UserShape };
  const user = (data as UserData)?.me ?? (data as UserData)?.user;
  usePageTitle(user?.displayName ?? "Profile");

  if (loading && !user) {
    return (
      <>
        <Navbar />
        <div className="page-shell"><ListSkeleton rows={4} /></div>
      </>
    );
  }

  if (!user) {
    return (
      <>
        <Navbar />
        <div className="page-shell">
          <EmptyState page title="No profile here" description="The person may have deleted their account, or the link is wrong." />
        </div>
        <Footer />
      </>
    );
  }

  if (user.isHidden) {
    return (
      <>
        <Navbar />
        <div className="page-shell">
          <EmptyState page title={`${user.displayName} keeps this profile private`} description="Their problems and projects are still public." action={<Button to="/builders">Browse builders</Button>} />
        </div>
        <Footer />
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
          bio:         bio.trim(),
          location:    location.trim(),
          website:     website.trim(),
          github:      normalizeHandle(github.trim()),
          twitter:     normalizeHandle(twitter.trim()),
        },
      });
      showToast("Profile saved.", "success");
      setEditing(false);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Your profile was not saved. Try again.", "error");
    }
  }

  const problems = user.problemsPosted ?? [];
  const votes = problems.reduce((sum, p) => sum + p.validationCount, 0);
  const most = Math.max(1, top?.problems[0]?.validationCount ?? 0, ...problems.map((p) => p.validationCount));
  const projects = [...(projectData?.user?.projects ?? [])].sort((x, y) => Number(x.status === "ABANDONED") - Number(y.status === "ABANDONED"));
  const builder = user.builderProfile;
  const builderBio = builder?.bio && builder.bio !== user.bio ? builder.bio : null;

  return (
    <>
      <Navbar />
      <div className="page-shell">
        {editing ? (
          <div className="profile-edit">
            <header className="page-head"><h1 className="page-title page-title--large">Edit profile</h1></header>
            <form onSubmit={saveEdit} className="panel">
            <div className="profile-edit-row">
              <div className="form-field">
                <label className="form-label" htmlFor="p-name">Name</label>
                <input id="p-name" className="form-input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={60} required />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="p-location">Location</label>
                <input id="p-location" className="form-input" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="City, country" />
              </div>
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="p-bio">About you</label>
              <textarea id="p-bio" className="form-textarea" rows={3} value={bio} onChange={(e) => setBio(e.target.value)} />
            </div>
            <div className="profile-edit-row">
              <div className="form-field">
                <label className="form-label" htmlFor="p-website">Website</label>
                <input id="p-website" className="form-input" type="url" value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://" />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="p-github">GitHub username</label>
                <input id="p-github" className="form-input" value={github} onChange={(e) => setGithub(e.target.value)} />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="p-x">X username</label>
                <input id="p-x" className="form-input" value={twitter} onChange={(e) => setTwitter(e.target.value)} />
              </div>
            </div>
            <div className="page-actions">
              <Button type="submit" loading={saving}>Save profile</Button>
              <Button variant="outlined" onClick={() => setEditing(false)}>Cancel</Button>
            </div>
            </form>
          </div>
        ) : (
          <>
            <header className={`profile-head${builder || isOwnProfile ? "" : " profile-head--alone"}`}>
              <div className="profile-who">
                <div className="profile-name">
                  <Avatar name={user.displayName} size="xl" />
                  <div>
                    <h1 className="page-title page-title--large">{user.displayName}</h1>
                    {user.bio && <p>{user.bio}</p>}
                  </div>
                </div>
                {builderBio && <p className="profile-about">{builderBio}</p>}
                <div className="profile-meta">
                  {user.location && <span>{user.location}</span>}
                  <span>Joined {memberSince(user.createdAt)}</span>
                  {votes > 0 && <span>{plural(votes, "vote")} on problems they posted</span>}
                  {user.website && <a href={normalizeUrl(user.website)} target="_blank" rel="noopener noreferrer">{bareUrl(user.website)}</a>}
                  {user.github && <a href={`https://github.com/${user.github}`} target="_blank" rel="noopener noreferrer">GitHub</a>}
                  {user.twitter && <a href={`https://x.com/${user.twitter}`} target="_blank" rel="noopener noreferrer">X</a>}
                </div>
                {isOwnProfile && <div className="profile-actions"><Button variant="outlined" onClick={startEdit}>Edit profile</Button></div>}
              </div>
              {builder ? <BuilderFacts profile={builder} isOwn={isOwnProfile} /> : isOwnProfile && (
                <section className="profile-builder">
                  <h2>Do you build things?</h2>
                  <p>Say what you can do and when, and people can find you in the builder list.</p>
                  <Button size="sm" to="/me/builder">Add a builder profile</Button>
                </section>
              )}
            </header>

            {projects.length > 0 && (
              <section className="page-section">
                <h2 className="page-section-title">Projects <span>{projects.length}</span></h2>
                <div className="problem-list">{projects.map((p) => <ProjectDemandRow key={p.id} project={p} />)}</div>
              </section>
            )}

            <section className="page-section">
              <h2 className="page-section-title">Problems posted {problems.length > 0 && <span>{problems.length}</span>}</h2>
              {problems.length === 0 ? (
                <EmptyState
                  title={isOwnProfile ? "You have not posted a problem" : "None yet"}
                  description={isOwnProfile ? "Post one and see who else has it." : `${user.displayName} has not posted a problem.`}
                  action={isOwnProfile ? <Button to="/post">Post a problem</Button> : undefined}
                />
              ) : (
                <div className="problem-list">{problems.map((p) => <ProblemDemandRow key={p.id} problem={p} most={most} />)}</div>
              )}
            </section>
          </>
        )}
      </div>
      <Footer />
    </>
  );
}
