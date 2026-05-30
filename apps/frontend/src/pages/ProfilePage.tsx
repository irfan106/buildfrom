import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { ProblemCard } from "../components/ProblemCard";
import { BuilderProfileCard } from "../components/BuilderProfileCard";
import { EmptyState } from "../components/EmptyState";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { GET_USER, GET_ME } from "../graphql/queries";
import { UPDATE_USER_PROFILE } from "../graphql/mutations";

export function ProfilePage() {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuth();
  const isOwnProfile = currentUser?.uid === id;

  const { data, loading } = useQuery(isOwnProfile ? GET_ME : GET_USER, {
    variables: isOwnProfile ? {} : { id },
  });

  const [editing, setEditing] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [bio, setBio] = useState("");

  const { showToast } = useToast();

  const [updateProfile, { loading: saving }] = useMutation(UPDATE_USER_PROFILE, {
    refetchQueries: [{ query: GET_ME }],
  });

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="page-shell">
          <div className="spinner" />
        </div>
      </>
    );
  }

  type BuilderProfileShape = {
    userId: string;
    skills: string[];
    experienceLevel: string;
    availability: string;
    bio?: string | null;
    links: string[];
  };
  type UserData = { me?: UserShape; user?: UserShape };
  type UserShape = {
    id: string;
    displayName: string;
    bio?: string | null;
    problemsPosted: Parameters<typeof ProblemCard>[0]["problem"][];
    builderProfile?: BuilderProfileShape | null;
  };
  const user = (data as UserData)?.me ?? (data as UserData)?.user;
  if (!user) {
    return (
      <>
        <Navbar />
        <div className="page-shell">
          <EmptyState icon="👤" title="User not found" description="This user profile could not be loaded." />
        </div>
      </>
    );
  }

  function startEdit() {
    if (!user) return;
    setDisplayName(user.displayName);
    setBio(user.bio ?? "");
    setEditing(true);
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    try {
      await updateProfile({ variables: { displayName, bio } });
      showToast("Profile updated", "success");
      setEditing(false);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to update profile", "error");
    }
  }

  const initials = (user.displayName as string)?.slice(0, 2).toUpperCase() ?? "??";

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="profile-header">
          <div className="profile-avatar">{initials}</div>
          <div className="profile-info">
            {editing ? (
              <form onSubmit={saveEdit} className="profile-edit-form">
                <input
                  className="form-input"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Display name"
                />
                <input
                  className="form-input"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Short bio..."
                />
                <div className="idea-form-actions">
                  <button type="submit" className="btn-primary" disabled={saving}>
                    {saving ? "Saving…" : "Save"}
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => setEditing(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                <span className="profile-name">{user.displayName}</span>
                {user.bio && <span className="profile-bio">{user.bio}</span>}
                {isOwnProfile && (
                  <button
                    type="button"
                    className="btn-ghost profile-edit-btn"
                    onClick={startEdit}
                  >
                    Edit profile
                  </button>
                )}
              </>
            )}
          </div>
        </div>

        {/* ── Builder profile section ── */}
        <section aria-label="Builder profile" className="profile-section">
          <div className="profile-section-header">
            <h3 className="section-heading">Builder Profile</h3>
            {isOwnProfile && (
              <Link to="/me/builder" className="btn-ghost btn-sm">
                {user.builderProfile ? "Edit" : "Set up"}
              </Link>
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
        </section>

        <h3 className="section-heading">Problems posted</h3>
        {user.problemsPosted?.length === 0 ? (
          <EmptyState
            icon="📝"
            title="No problems posted yet"
            description="Problems you post will appear here."
          />
        ) : (
          <div className="problem-grid">
            {user.problemsPosted?.map((p: Parameters<typeof ProblemCard>[0]["problem"]) => (
              <ProblemCard key={p.id} problem={p} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
