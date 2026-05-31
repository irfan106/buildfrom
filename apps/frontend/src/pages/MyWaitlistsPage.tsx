import "./MyWaitlistsPage.css";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { useQuery, useMutation } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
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
  PROJECT_PAGE:  "Project page",
  ACTIVITY_FEED: "Activity feed",
  OTHER:         "Other",
};

function relativeDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function MyWaitlistsPage() {
  const { showToast } = useToast();
  const [leaving, setLeaving] = useState<string | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const { data, loading } = useQuery(GET_MY_WAITLIST_ENTRIES);
  const [leaveWaitlist] = useMutation(LEAVE_WAITLIST, {
    refetchQueries: [{ query: GET_MY_WAITLIST_ENTRIES }],
  });

  const entries = (data as WaitlistData | undefined)?.myWaitlistEntries ?? [];

  async function handleLeave(projectId: string) {
    setLeaving(projectId);
    setConfirmId(null);
    try {
      await leaveWaitlist({ variables: { projectId } });
      showToast("Left waitlist", "success");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to leave waitlist", "error");
    } finally {
      setLeaving(null);
    }
  }

  const activeCount = entries.filter((e) => e.project.status === "ACTIVE").length;

  return (
    <>
      <Navbar />
      <div className="page-shell">

        {/* Hero */}
        <div className="wl-hero">
          <span className="section-pill">My account</span>
          <h1 className="wl-hero-title">My Waitlists</h1>
          <p className="wl-hero-sub">
            {entries.length > 0
              ? <>{entries.length} waitlist{entries.length !== 1 ? "s" : ""} · {activeCount} active project{activeCount !== 1 ? "s" : ""}</>
              : "Projects you've joined waitlists for"}
          </p>
        </div>

        <div className="wl-layout">

          {/* Main */}
          <main className="wl-main">
            {loading ? (
              <div className="waitlist-entry-list">
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="waitlist-entry-card wl-skeleton">
                    <div className="skel-line skel-line--w-60 skel-mb" />
                    <div className="skel-line skel-line--w-30" />
                  </div>
                ))}
              </div>
            ) : entries.length === 0 ? (
              <EmptyState
                icon="📋"
                title="No waitlists yet"
                description="Join a project's waitlist to get notified when it launches."
                action={<Button to="/discover">Discover projects</Button>}
              />
            ) : (
              <div className="waitlist-entry-list">
                {entries.map((entry) => (
                  <div
                    key={entry.id}
                    className={`waitlist-entry-card wl-entry-card--${entry.project.status.toLowerCase()}`}
                  >
                    <div className="waitlist-entry-main">
                      <div className="waitlist-entry-header">
                        <Link to={`/projects/${entry.project.id}`} className="waitlist-entry-title">
                          {entry.project.title}
                        </Link>
                        <ProjectStatusBadge status={entry.project.status} />
                      </div>

                      {entry.project.problem && (
                        <p className="waitlist-entry-problem">↳ {entry.project.problem.title}</p>
                      )}

                      <div className="waitlist-entry-meta">
                        <span>Joined {relativeDate(entry.createdAt)}</span>
                        <span className="waitlist-entry-meta-sep">·</span>
                        <span>{entry.email}</span>
                        <span className="waitlist-entry-meta-sep">·</span>
                        <span className="source-pill">{SOURCE_LABELS[entry.source] ?? entry.source}</span>
                      </div>
                    </div>

                    <div className="wl-entry-actions">
                      {confirmId === entry.projectId ? (
                        <>
                          <Button
                            variant="contained"
                            destructive
                            size="sm"
                            onClick={() => handleLeave(entry.projectId)}
                            disabled={leaving === entry.projectId}
                          >
                            {leaving === entry.projectId ? "Leaving…" : "Confirm leave"}
                          </Button>
                          <Button
                            variant="outlined"
                            size="sm"
                            onClick={() => setConfirmId(null)}
                          >
                            Cancel
                          </Button>
                        </>
                      ) : (
                        <button
                          type="button"
                          className="waitlist-leave-btn"
                          onClick={() => setConfirmId(entry.projectId)}
                          disabled={leaving === entry.projectId}
                        >
                          Leave
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>

          {/* Sidebar */}
          <aside className="wl-sidebar">
            {entries.length > 0 && (
              <div className="wl-sidebar-card">
                <p className="wl-sidebar-title">Overview</p>
                <dl className="wl-stats">
                  <div className="wl-stat-row">
                    <dt>Waitlists</dt>
                    <dd>{entries.length}</dd>
                  </div>
                  <div className="wl-stat-row">
                    <dt>Active projects</dt>
                    <dd className="wl-stat-active">{activeCount}</dd>
                  </div>
                </dl>
              </div>
            )}

            <div className="wl-sidebar-card wl-sidebar-card--tip">
              <p className="wl-sidebar-title">What is a waitlist?</p>
              <p className="wl-sidebar-tip-text">
                Builders use waitlists to gauge demand before launch. Being on one means you'll hear first when the product ships.
              </p>
            </div>

            <Link to="/discover" className="wl-discover-cta">
              Discover more projects →
            </Link>
          </aside>
        </div>
      </div>
      <Footer />
    </>
  );
}
