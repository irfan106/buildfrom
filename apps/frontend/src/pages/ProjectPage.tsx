import "../styles/detail-page.css";
import "./ProjectPage.css";
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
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
        <div className="page-shell">
          <div className="spinner" />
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
          <EmptyState
            icon="🔍"
            title="Project not found"
            description="This project may have been removed or the link is incorrect."
          />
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

  // Determine what join section to show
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

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="detail-layout">
          {project.problem ? (
            <Link to={`/problems/${project.problemId}`} className="detail-back">
              ← Back to problem
            </Link>
          ) : (
            <Link to="/feed" className="detail-back">← Back to feed</Link>
          )}

          {/* ── Main card ── */}
          <div className="detail-card">
            <div className="project-header">
              <div className="project-header-left">
                <ProjectStatusBadge status={project.status} />
                <h2>{project.title}</h2>
              </div>

              <div className="project-header-actions">
                <FollowProjectButton
                  projectId={project.id}
                  isFollowing={project.isFollowing}
                  followerCount={project.followerCount}
                  isLoggedIn={isLoggedIn}
                  isBuilder={project.isBuilder}
                />
                {project.isBuilder && !editing && (
                  <>
                    <Link to={`/projects/${project.id}/analytics`} className="btn-ghost btn-sm">Analytics</Link>
                    <button className="btn-ghost btn-sm" onClick={startEdit}>Edit</button>
                    {project.status !== "ABANDONED" && (
                      <button className="btn-danger btn-sm" onClick={handleAbandon} disabled={abandoning}>
                        {abandoning ? "Abandoning…" : "Abandon"}
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>

            {editing ? (
              <form onSubmit={handleUpdate} noValidate style={{ marginTop: "1rem" }}>
                {editError && <p className="form-error" role="alert">{editError}</p>}

                <div className="form-field">
                  <label className="form-label">
                    Title <span className="form-label-hint">(5–120 chars)</span>
                  </label>
                  <input
                    className="form-input"
                    value={editTitle}
                    onChange={(e) => setEditTitle(e.target.value)}
                    maxLength={120}
                    aria-required="true"
                  />
                </div>

                <div className="form-field">
                  <label className="form-label">
                    Description <span className="form-label-hint">(20–2000 chars)</span>
                  </label>
                  <textarea
                    className="form-textarea"
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    rows={5}
                    maxLength={2000}
                    aria-required="true"
                  />
                </div>

                <div className="form-field">
                  <label className="form-label">Status</label>
                  <select
                    className="form-input"
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                  >
                    {EDITABLE_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s.charAt(0) + s.slice(1).toLowerCase()}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="idea-form-actions">
                  <button type="submit" className="btn-primary" disabled={updating}>
                    {updating ? "Saving…" : "Save changes"}
                  </button>
                  <button type="button" className="btn-ghost" onClick={() => setEditing(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
                <p style={{ marginTop: "0.75rem" }}>{project.description}</p>
                {project.scoreBreakdown && (
                  <ValidationScoreBreakdown
                    breakdown={project.scoreBreakdown}
                    open={showBreakdown}
                    onToggle={() => setShowBreakdown((v) => !v)}
                  />
                )}
              </>
            )}
          </div>

          {/* ── Problem + Idea links ── */}
          <div className="project-links">
            {project.problem && (
              <Link to={`/problems/${project.problemId}`} className="project-link-card">
                <span className="project-link-label">Problem</span>
                <span className="project-link-title">{project.problem.title}</span>
              </Link>
            )}
            {project.idea && (
              <div className="project-link-card project-link-card--static">
                <span className="project-link-label">Idea</span>
                <span className="project-link-title">{project.idea.title}</span>
              </div>
            )}
          </div>

          {/* ── Builder ── */}
          <section aria-label="Builder" className="project-section">
            <h3 className="section-heading">Builder</h3>
            <div className="project-builder-card">
              <div className="project-builder-avatar">
                {project.builder.displayName[0]?.toUpperCase() ?? "?"}
              </div>
              <div>
                <Link to={`/profile/${project.builder.id}`} className="project-builder-name project-builder-name--link">
                  {project.builder.displayName}
                </Link>
                {project.builder.bio && (
                  <div className="project-builder-bio">{project.builder.bio}</div>
                )}
              </div>
            </div>
          </section>

          {/* ── Collaborators ── */}
          <section aria-label="Collaborators" className="project-section">
            <h3 className="section-heading">
              Collaborators ({project.collaboratorIds.length})
            </h3>
            {project.collaborators.length === 0 ? (
              <EmptyState
                icon="👥"
                title="No collaborators yet"
                description="Approve join requests to add collaborators."
              />
            ) : (
              <div className="collaborators-row">
                {project.collaborators.map((c) => (
                  <div
                    key={c.id}
                    className="collab-avatar"
                    title={c.displayName}
                    aria-label={c.displayName}
                  >
                    {c.displayName[0]?.toUpperCase() ?? "?"}
                  </div>
                ))}
              </div>
            )}

            {project.isCollaborator && (
              <div className="member-status-row">
                <span className="member-badge">✓ You're a member</span>
                <button
                  className="btn-ghost btn-sm"
                  onClick={handleLeave}
                  disabled={leaving}
                  style={{ marginLeft: "auto" }}
                >
                  {leaving ? "Leaving…" : "Leave project"}
                </button>
              </div>
            )}
          </section>

          {/* ── Want this? (Waitlist + Pay intent) ── */}
          {project.status !== "ABANDONED" && !project.isBuilder && (() => {
            const displayWaitlistCount = localWaitlistCount ?? project.waitlistCount;
            const showJoined = waitlistEmail !== null || project.isOnWaitlist;
            const joinedEmail = waitlistEmail ?? (currentUser?.email ?? "");
            return (
              <section aria-label="Interest signals" className="project-section">
                <div className="waitlist-form-card">
                  <div className="waitlist-form-header">
                    <h3 className="waitlist-form-title">Want this built?</h3>
                    {displayWaitlistCount > 0 && (
                      <span className="waitlist-count-pill">{displayWaitlistCount} signed up</span>
                    )}
                  </div>
                  <p className="waitlist-form-desc">
                    Signal your interest to help the builder prioritize.
                  </p>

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
                        <button
                          type="button"
                          className="pay-intent-btn"
                          onClick={() => setPayIntentDialogOpen(true)}
                        >
                          💰 I'd pay for this
                        </button>
                      )
                    ) : (
                      <Link to="/login" className="pay-intent-btn">
                        Sign in to express interest
                      </Link>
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
              </section>
            );
          })()}

          {/* ── Join request section ── */}
          {showPending && (
            <div className="join-request-pending-banner" aria-live="polite">
              <span className="join-request-status join-request-status--pending">
                ⏳ Pending review
              </span>
              <p style={{ color: "var(--light-text-sec)", fontSize: "var(--fs-sm)", margin: "0.5rem 0 0" }}>
                Your join request is awaiting the builder's response.{" "}
                <Link to="/me/requests" style={{ color: "var(--emerald)" }}>View all requests</Link>
              </p>
            </div>
          )}

          {showJoinForm && (
            <JoinRequestForm
              projectId={project.id}
              wasRejected={myRequest?.status === "REJECTED"}
            />
          )}

          {!isLoggedIn && !project.isBuilder && project.status !== "ABANDONED" && (
            <p style={{ color: "var(--light-text-muted)", fontSize: "var(--fs-sm)" }}>
              <Link to="/login" style={{ color: "var(--emerald)" }}>Sign in</Link> to request to join this project.
            </p>
          )}

          {/* ── Builder inbox ── */}
          <JoinRequestsList
            requests={project.pendingJoinRequests}
            projectId={project.id}
          />

          {/* ── Timeline ── */}
          <section aria-label="Updates" className="project-section">
            <div className="project-section-header">
              <h3 className="section-heading">
                Updates ({project.updateCount})
              </h3>
              {project.isBuilder && (
                <ProjectUpdateForm
                  projectId={project.id}
                  onPosted={(u) => setTimelineUpdates((prev) => [u, ...(prev ?? project.updates)])}
                />
              )}
            </div>
            <ProjectTimeline
              updates={timelineUpdates ?? project.updates}
              currentUserId={currentUser?.uid ?? null}
            />
          </section>
        </div>
      </div>
    </>
  );
}
