import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { EmptyState } from "../components/EmptyState";
import { ProjectStatusBadge } from "../components/ProjectStatusBadge";
import { useToast } from "../context/ToastContext";
import { GET_MY_WAITLIST_ENTRIES } from "../graphql/queries";
import { LEAVE_WAITLIST } from "../graphql/mutations";

type WaitlistProject = {
  id: string;
  title: string;
  status: string;
  problem?: { id: string; title: string } | null;
};

type WaitlistEntry = {
  id: string;
  projectId: string;
  email: string;
  source: string;
  createdAt: string;
  project: WaitlistProject;
};

type WaitlistData = { myWaitlistEntries: WaitlistEntry[] };

const SOURCE_LABELS: Record<string, string> = {
  PROJECT_PAGE: "Project page",
  ACTIVITY_FEED: "Activity feed",
  OTHER: "Other",
};

function relativeDate(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function MyWaitlistsPage() {
  const { showToast } = useToast();
  const [leaving, setLeaving] = useState<string | null>(null);

  const { data, loading } = useQuery(GET_MY_WAITLIST_ENTRIES);
  const [leaveWaitlist] = useMutation(LEAVE_WAITLIST, {
    refetchQueries: [{ query: GET_MY_WAITLIST_ENTRIES }],
  });

  const entries = (data as WaitlistData | undefined)?.myWaitlistEntries ?? [];

  async function handleLeave(projectId: string, projectTitle: string) {
    if (!window.confirm(`Leave the waitlist for "${projectTitle}"?`)) return;
    setLeaving(projectId);
    try {
      await leaveWaitlist({ variables: { projectId } });
      showToast("Left waitlist", "success");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to leave waitlist", "error");
    } finally {
      setLeaving(null);
    }
  }

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="my-waitlists-layout">
          <h1 className="my-waitlists-title">My Waitlists</h1>
          <p className="my-waitlists-subtitle">
            Projects you've signed up to hear from when they launch.
          </p>

          {loading ? (
            <div className="waitlist-entry-list">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="waitlist-entry-card waitlist-entry-card--skeleton">
                  <div className="skeleton" style={{ height: "1rem", width: "45%" }} />
                  <div className="skeleton" style={{ height: "0.75rem", width: "28%", marginTop: "0.5rem" }} />
                  <div className="skeleton" style={{ height: "0.7rem", width: "35%", marginTop: "0.4rem" }} />
                </div>
              ))}
            </div>
          ) : entries.length === 0 ? (
            <EmptyState
              icon="📋"
              title="No waitlists yet"
              description="Join a project's waitlist to get notified when it launches."
              action={<Link to="/discover" className="btn-primary">Discover projects</Link>}
            />
          ) : (
            <div className="waitlist-entry-list">
              {entries.map((entry) => (
                <div key={entry.id} className="waitlist-entry-card">
                  <div className="waitlist-entry-main">
                    <div className="waitlist-entry-header">
                      <Link
                        to={`/projects/${entry.project.id}`}
                        className="waitlist-entry-title"
                      >
                        {entry.project.title}
                      </Link>
                      <ProjectStatusBadge status={entry.project.status} />
                    </div>

                    {entry.project.problem && (
                      <p className="waitlist-entry-problem">↳ {entry.project.problem.title}</p>
                    )}

                    <div className="waitlist-entry-meta">
                      <span>Signed up {relativeDate(entry.createdAt)}</span>
                      <span className="waitlist-entry-meta-sep">·</span>
                      <span>{entry.email}</span>
                      <span className="waitlist-entry-meta-sep">·</span>
                      <span className="source-pill">
                        {SOURCE_LABELS[entry.source] ?? entry.source}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    className="waitlist-leave-btn"
                    onClick={() => handleLeave(entry.project.id, entry.project.title)}
                    disabled={leaving === entry.project.id}
                    aria-label={`Leave waitlist for ${entry.project.title}`}
                  >
                    {leaving === entry.project.id ? "Leaving…" : "Leave"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
