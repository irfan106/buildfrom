import "../styles/detail-page.css";
import "./ProjectPage.css";
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "../components/Button";
import { useQuery, useMutation } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { EmptyState } from "../components/EmptyState";
import { ProjectStatusBadge } from "../components/ProjectStatusBadge";
import { JoinRequestForm } from "../components/JoinRequestForm";
import { JoinRequestsList } from "../components/JoinRequestsList";
import { ProjectTimeline } from "../components/ProjectTimeline";
import { ProjectUpdateForm } from "../components/ProjectUpdateForm";
import { FollowProjectButton } from "../components/FollowProjectButton";
import { WaitlistForm } from "../components/WaitlistForm";
import { WaitlistJoinedBadge } from "../components/WaitlistJoinedBadge";
import { PayIntentDialog } from "../components/PayIntentDialog";
import { PayIntentBadge } from "../components/PayIntentBadge";
import type { PayIntentResult } from "../components/PayIntentDialog";
import { ValidationScoreBreakdown } from "../components/ValidationScoreBreakdown";
import type { ScoreBreakdown } from "../components/ValidationScoreBreakdown";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { GET_PROJECT } from "../graphql/queries";
import { UPDATE_PROJECT, ABANDON_PROJECT, LEAVE_PROJECT } from "../graphql/mutations";
import type { ProjectUpdate } from "../components/ProjectUpdateCard";

type JoinRequest = {
  id: string;
  status: string;
  message: string;
  createdAt: string;
};

type PendingRequest = {
  id: string;
  userId: string;
  message: string;
  createdAt: string;
  user: { id: string; displayName: string };
};

type Project = {
  id: string;
  problemId: string;
  ideaId: string;
  builderId: string;
  status: string;
  title: string;
  description: string;
  collaboratorIds: string[];
  isBuilder: boolean;
  isCollaborator: boolean;
  isFollowing: boolean;
  followerCount: number;
  updateCount: number;
  lastUpdateAt: string | null;
  waitlistCount: number;
  payIntentCount: number;
  isOnWaitlist: boolean;
  validationScore: number;
  scoreBreakdown?: ScoreBreakdown | null;
  myPayIntent?: { id: string; priceWillingness: string | null; note?: string | null } | null;
  createdAt: string;
  updatedAt: string;
  problem?: { id: string; title: string; category?: string | null; tags: string[] } | null;
  idea?: { id: string; title: string; description: string } | null;
  builder: { id: string; displayName: string; bio?: string | null };
  collaborators: { id: string; displayName: string }[];
  myJoinRequest?: JoinRequest | null;
  pendingJoinRequests: PendingRequest[];
  updates: ProjectUpdate[];
};

type ProjectData = { project: Project | null };

const EDITABLE_STATUSES = ["ACTIVE", "PAUSED", "COMPLETED"];

export function ProjectPage() {
  const { id } = useParams<{ id: string }>();
  const { currentUser } = useAuth();
  const { showToast } = useToast();

  const { data, loading } = useQuery(GET_PROJECT, { variables: { id } });

  const [updateProject, { loading: updating }] = useMutation(UPDATE_PROJECT, {
    refetchQueries: [{ query: GET_PROJECT, variables: { id } }],
  });
  const [abandonProject, { loading: abandoning }] = useMutation(ABANDON_PROJECT, {
    refetchQueries: [{ query: GET_PROJECT, variables: { id } }],
  });
  const [leaveProject, { loading: leaving }] = useMutation(LEAVE_PROJECT, {
    refetchQueries: [{ query: GET_PROJECT, variables: { id } }],
  });

  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editStatus, setEditStatus] = useState("");
  const [editError, setEditError] = useState<string | null>(null);
  const [timelineUpdates, setTimelineUpdates] = useState<ProjectUpdate[] | null>(null);
  const [waitlistEmail, setWaitlistEmail] = useState<string | null>(null);
  const [localWaitlistCount, setLocalWaitlistCount] = useState<number | null>(null);
  const [localPayIntent, setLocalPayIntent] = useState<PayIntentResult | null>(null);
  const [localPayIntentCount, setLocalPayIntentCount] = useState<number | null>(null);
  const [payIntentDialogOpen, setPayIntentDialogOpen] = useState(false);
  const [showBreakdown, setShowBreakdown] = useState(false);

  useEffect(() => {
    const p = (data as ProjectData | undefined)?.project;
    if (p && localWaitlistCount === null) {
      setLocalWaitlistCount(p.waitlistCount);
      setLocalPayIntentCount(p.payIntentCount);
      if (p.isOnWaitlist && currentUser?.email) setWaitlistEmail(currentUser.email);
      if (p.myPayIntent) setLocalPayIntent(p.myPayIntent as PayIntentResult);
    }
  }, [data, currentUser, localWaitlistCount]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="page-shell" style={{ paddingTop: "calc(var(--nav-h) + var(--sp-8))" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: "var(--sp-3)", marginBottom: "var(--sp-6)" }}>
            <div className="skeleton skel-line skel-line--lg" style={{ width: "55%" }} />
            <div className="skeleton skel-line" style={{ width: "30%" }} />
            <div className="skeleton skel-line skel-line--w-full" />
            <div className="skeleton skel-line skel-line--w-75" />
          </div>
          <div style={{ display: "flex", gap: "var(--sp-6)", alignItems: "flex-start" }}>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "var(--sp-4)" }}>
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="skeleton-card">
                  <div className="skeleton skel-line skel-line--lg skel-line--w-60" />
                  <div className="skeleton skel-line skel-line--w-full" />
                  <div className="skeleton skel-line skel-line--w-75" />
                  <div className="skeleton skel-line skel-line--w-60" />
                </div>
              ))}
            </div>
            <div style={{ width: 260, flexShrink: 0, display: "flex", flexDirection: "column", gap: "var(--sp-3)" }}>
              <div className="skeleton-card">
                <div className="skeleton skel-line skel-line--w-60" />
                <div className="skeleton skel-line skel-line--w-full" />
                <div className="skeleton skel-line skel-line--w-30" />
              </div>
              <div className="skeleton-card">
                <div className="skeleton skel-line skel-line--w-75" />
                <div className="skeleton skel-line skel-line--w-full" />
              </div>
            </div>
          </div>
        </div>
      </>
    );
  }

  const project = (data as ProjectData | undefined)?.project;
  if (!project) {
    return (
      <>
        <Navbar />
        <div className="page-shell">
          <EmptyState icon="🔍" title="Project not found" description="This project may have been removed or the link is incorrect." />
        </div>
      </>
    );
  }

  function startEdit() {
    setEditTitle(project!.title);
    setEditDesc(project!.description);
    setEditStatus(project!.status);
    setEditError(null);
    setEditing(true);
  }

  async function handleUpdate(e: React.FormEvent) {
    e.preventDefault();
    setEditError(null);
    const title = editTitle.trim();
    const description = editDesc.trim();
    if (title.length < 5 || title.length > 120) {
      setEditError("Title must be 5–120 characters");
      return;
    }
    if (description.length < 20 || description.length > 2000) {
      setEditError("Description must be 20–2000 characters");
      return;
    }
    try {
      await updateProject({ variables: { projectId: id, input: { title, description, status: editStatus } } });
      showToast("Project updated", "success");
      setEditing(false);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to update project", "error");
    }
  }

  async function handleAbandon() {
    if (!window.confirm("Abandon this project? This cannot be undone.")) return;
    try {
      await abandonProject({ variables: { projectId: id } });
      showToast("Project abandoned", "success");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to abandon project", "error");
    }
  }

  async function handleLeave() {
    if (!window.confirm("Leave this project?")) return;
    try {
      await leaveProject({ variables: { projectId: id } });
      showToast("Left project", "success");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to leave project", "error");
    }
  }

  const myRequest = project.myJoinRequest;
  const isLoggedIn = !!currentUser;
  const postedDate = new Date(project.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  const displayWaitlistCount = localWaitlistCount ?? project.waitlistCount;

  const showJoinForm =
    isLoggedIn &&
    !project.isBuilder &&
    !project.isCollaborator &&
    project.status !== "ABANDONED" &&
    (!myRequest || myRequest.status === "REJECTED");

  const showPending =
    !project.isBuilder &&
    !project.isCollaborator &&
    myRequest?.status === "PENDING";

  const showJoined = waitlistEmail !== null || project.isOnWaitlist;
  const joinedEmail = waitlistEmail ?? (currentUser?.email ?? "");

  return (
    <>
      <Navbar />
      <div className="page-shell">
        {project.problem ? (
          <Link to={`/problems/${project.problemId}`} className="detail-back">← Back to problem</Link>
        ) : (
          <Link to="/feed" className="detail-back">← Back to feed</Link>
        )}

        {/* Hero */}
        <article className="detail-hero">
          <div className="detail-hero-top">
            <div className="detail-hero-meta">
              <ProjectStatusBadge status={project.status} />
              {project.problem?.category && <span className="tag-pill">{project.problem.category}</span>}
            </div>
            <div className="proj-hero-actions">
              <FollowProjectButton
                projectId={project.id}
                isFollowing={project.isFollowing}
                followerCount={project.followerCount}
                isLoggedIn={isLoggedIn}
                isBuilder={project.isBuilder}
              />
              {project.isBuilder && !editing && (
                <>
                  <Button variant="outlined" size="sm" to={`/projects/${project.id}/analytics`}>Analytics</Button>
                  <Button variant="outlined" size="sm" onClick={startEdit}>Edit</Button>
                  {project.status !== "ABANDONED" && (
                    <Button variant="outlined" size="sm" destructive onClick={handleAbandon} disabled={abandoning}>
                      {abandoning ? "Abandoning…" : "Abandon"}
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>

          {editing ? (
            <form onSubmit={handleUpdate} noValidate className="proj-edit-form">
              {editError && <p className="form-error" role="alert">{editError}</p>}
              <div className="form-field">
                <label className="form-label">Title <span className="form-label-hint">(5–120 chars)</span></label>
                <input className="form-input" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} maxLength={120} aria-required="true" />
              </div>
              <div className="form-field">
                <label className="form-label">Description <span className="form-label-hint">(20–2000 chars)</span></label>
                <textarea className="form-textarea" value={editDesc} onChange={(e) => setEditDesc(e.target.value)} rows={5} maxLength={2000} aria-required="true" />
              </div>
              <div className="form-field">
                <label className="form-label">Status</label>
                <select className="form-input" value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                  {EDITABLE_STATUSES.map((s) => (
                    <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>
                  ))}
                </select>
              </div>
              <div className="idea-form-actions">
                <Button type="submit" loading={updating}>{updating ? "Saving…" : "Save changes"}</Button>
                <Button variant="outlined" onClick={() => setEditing(false)}>Cancel</Button>
              </div>
            </form>
          ) : (
            <>
              <h1 className="detail-hero-title">{project.title}</h1>
              <p className="detail-hero-desc">{project.description}</p>
            </>
          )}

          {(project.problem || project.idea) && !editing && (
            <div className="proj-origin-strip">
              {project.problem && (
                <Link to={`/problems/${project.problemId}`} className="proj-origin-chip">
                  <span className="proj-origin-label">Problem</span>
                  <span className="proj-origin-title">{project.problem.title}</span>
                </Link>
              )}
              {project.idea && (
                <div className="proj-origin-chip proj-origin-chip--static">
                  <span className="proj-origin-label">Idea</span>
                  <span className="proj-origin-title">{project.idea.title}</span>
                </div>
              )}
            </div>
          )}
        </article>

        {/* Two-column body */}
        <div className="detail-body">
          <div className="detail-main">
            <JoinRequestsList requests={project.pendingJoinRequests} projectId={project.id} />

            {showPending && (
              <div className="join-request-pending-banner" aria-live="polite">
                <span className="join-request-status join-request-status--pending">⏳ Pending review</span>
                <p className="detail-signin-nudge">
                  Your join request is awaiting the builder's response.{" "}
                  <Link to="/me/requests">View all requests</Link>
                </p>
              </div>
            )}

            {showJoinForm && (
              <JoinRequestForm projectId={project.id} wasRejected={myRequest?.status === "REJECTED"} />
            )}

            {!isLoggedIn && !project.isBuilder && project.status !== "ABANDONED" && (
              <p className="detail-signin-nudge">
                <Link to="/login">Sign in</Link> to request to join this project.
              </p>
            )}

            <section aria-label="Updates">
              <div className="detail-section-head">
                <h2 className="detail-section-title">Updates</h2>
                <span className="detail-section-count">{project.updateCount}</span>
                {project.isBuilder && (
                  <div className="proj-update-form-slot">
                    <ProjectUpdateForm
                      projectId={project.id}
                      onPosted={(u) => setTimelineUpdates((prev) => [u, ...(prev ?? project.updates)])}
                    />
                  </div>
                )}
              </div>
              <ProjectTimeline
                updates={timelineUpdates ?? project.updates}
                currentUserId={currentUser?.uid ?? null}
              />
            </section>
          </div>

          <aside className="detail-sidebar">
            {/* Traction */}
            <div className="detail-stat-card">
              <p className="detail-stat-card-title">Traction</p>
              <div className="detail-stats-list">
                <div className="detail-stat-row">
                  <span className="detail-stat-label">Followers</span>
                  <span className="detail-stat-value">{project.followerCount}</span>
                </div>
                <div className="detail-stat-row">
                  <span className="detail-stat-label">Waitlist</span>
                  <span className="detail-stat-value">{displayWaitlistCount}</span>
                </div>
                <div className="detail-stat-row">
                  <span className="detail-stat-label">Pay intent</span>
                  <span className="detail-stat-value">{localPayIntentCount ?? project.payIntentCount}</span>
                </div>
                <div className="detail-stat-row">
                  <span className="detail-stat-label">Updates</span>
                  <span className="detail-stat-value">{project.updateCount}</span>
                </div>
                <div className="detail-stat-row">
                  <span className="detail-stat-label">Launched</span>
                  <span className="detail-stat-value">{postedDate}</span>
                </div>
              </div>
            </div>

            {/* Validation score */}
            {project.scoreBreakdown && (
              <div className="detail-stat-card">
                <p className="detail-stat-card-title">Validation score</p>
                <ValidationScoreBreakdown
                  breakdown={project.scoreBreakdown}
                  open={showBreakdown}
                  onToggle={() => setShowBreakdown((v) => !v)}
                />
              </div>
            )}

            {/* Builder */}
            <div className="detail-stat-card">
              <p className="detail-stat-card-title">Builder</p>
              <div className="proj-builder-inline">
                <div className="proj-builder-avatar">
                  {project.builder.displayName[0]?.toUpperCase() ?? "?"}
                </div>
                <div className="proj-builder-info">
                  <Link to={`/profile/${project.builder.id}`} className="proj-builder-name">
                    {project.builder.displayName}
                  </Link>
                  {project.builder.bio && (
                    <p className="proj-builder-bio">{project.builder.bio}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Team */}
            {(project.collaborators.length > 0 || project.isCollaborator) && (
              <div className="detail-stat-card">
                <p className="detail-stat-card-title">Team ({project.collaboratorIds.length})</p>
                <div className="collaborators-row">
                  {project.collaborators.map((c) => (
                    <div key={c.id} className="collab-avatar" title={c.displayName} aria-label={c.displayName}>
                      {c.displayName[0]?.toUpperCase() ?? "?"}
                    </div>
                  ))}
                </div>
                {project.isCollaborator && (
                  <div className="member-status-row">
                    <span className="member-badge">✓ You're a member</span>
                    <Button variant="outlined" size="sm" onClick={handleLeave} disabled={leaving}>
                      {leaving ? "Leaving…" : "Leave"}
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Want this? */}
            {project.status !== "ABANDONED" && !project.isBuilder && (
              <>
                <div className="detail-stat-card proj-waitlist-card">
                  <div className="proj-waitlist-header">
                    <p className="detail-stat-card-title">Want this built?</p>
                    {displayWaitlistCount > 0 && (
                      <span className="waitlist-count-pill">{displayWaitlistCount} signed up</span>
                    )}
                  </div>
                  <p className="proj-waitlist-desc">Signal interest to help the builder prioritize.</p>

                  {showJoined ? (
                    <WaitlistJoinedBadge
                      projectId={project.id}
                      email={joinedEmail}
                      onLeft={() => {
                        setWaitlistEmail(null);
                        setLocalWaitlistCount((c) => Math.max(0, (c ?? 1) - 1));
                      }}
                    />
                  ) : (
                    <WaitlistForm
                      projectId={project.id}
                      onJoined={(email) => {
                        setWaitlistEmail(email);
                        setLocalWaitlistCount((c) => (c ?? 0) + 1);
                      }}
                    />
                  )}

                  <div className="waitlist-cta-row">
                    {isLoggedIn ? (
                      localPayIntent ? (
                        <PayIntentBadge
                          projectId={project.id}
                          intent={localPayIntent}
                          onUpdated={(updated) => setLocalPayIntent(updated)}
                          onCleared={() => {
                            setLocalPayIntent(null);
                            setLocalPayIntentCount((c) => Math.max(0, (c ?? 1) - 1));
                          }}
                        />
                      ) : (
                        <button type="button" className="pay-intent-btn" onClick={() => setPayIntentDialogOpen(true)}>
                          💰 I'd pay for this
                        </button>
                      )
                    ) : (
                      <Link to="/login" className="pay-intent-btn">Sign in to express interest</Link>
                    )}
                  </div>
                </div>

                {payIntentDialogOpen && (
                  <PayIntentDialog
                    projectId={project.id}
                    onRecorded={(intent) => {
                      setLocalPayIntent(intent);
                      setLocalPayIntentCount((c) => (c ?? 0) + 1);
                      setPayIntentDialogOpen(false);
                    }}
                    onClose={() => setPayIntentDialogOpen(false)}
                  />
                )}
              </>
            )}
          </aside>
        </div>
      </div>
      <Footer />
    </>
  );
}
