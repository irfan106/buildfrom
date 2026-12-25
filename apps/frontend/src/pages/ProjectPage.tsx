import "../styles/detail-page.css";
import "./ProjectPage.css";
import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Avatar } from "../components/Avatar";
import { Button } from "../components/Button";
import { ListSkeleton } from "../components/ListSkeleton";
import { ShareButton } from "../components/ProblemActions";
import { usePageTitle } from "../hooks/usePageTitle";
import { categoryLabel, hueClass, plural, shortDate } from "../lib/format";
import { useQuery, useMutation } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { Select } from "../components/Select";
import { Footer } from "../components/Footer";
import { EmptyState } from "../components/EmptyState";
import { ProjectSuggestions } from "../components/Suggestions";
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
import { ScoreRows, type ScoreBreakdown } from "../components/ScoreRows";
import { ScoreParts } from "../components/ProjectDemandRow";
import { getScoreTier } from "../components/ValidationScoreBadge";
import { Threads } from "../components/Threads";
import { CodeText } from "../components/CodeText";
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
  problem?: { id: string; title: string; category?: string | null; validationCount: number } | null;
  idea?: { id: string; title: string; voteCount: number; author?: { id: string; displayName: string } | null } | null;
  builder: { id: string; displayName: string; bio?: string | null };
  collaborators: { id: string; displayName: string }[];
  myJoinRequest?: JoinRequest | null;
  pendingJoinRequests: PendingRequest[];
  updates: ProjectUpdate[];
};

type ProjectData = { project: Project | null };

const EDITABLE_STATUSES = [
  { value: "ACTIVE", label: "Active" },
  { value: "PAUSED", label: "Paused" },
  { value: "COMPLETED", label: "Completed" },
];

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
  const [posting, setPosting] = useState(false);
  const [joining, setJoining] = useState(false);

  useEffect(() => {
    const p = (data as ProjectData | undefined)?.project;
    if (p && localWaitlistCount === null) {
      setLocalWaitlistCount(p.waitlistCount);
      setLocalPayIntentCount(p.payIntentCount);
      if (p.isOnWaitlist && currentUser?.email) setWaitlistEmail(currentUser.email);
      if (p.myPayIntent) setLocalPayIntent(p.myPayIntent as PayIntentResult);
    }
  }, [data, currentUser, localWaitlistCount]);

  const project = (data as ProjectData | undefined)?.project;
  usePageTitle(project?.title ?? "Project");

  if (loading && !project) {
    return (
      <>
        <Navbar />
        <div className="page-shell"><ListSkeleton rows={4} /></div>
      </>
    );
  }

  if (!project) {
    return (
      <>
        <Navbar />
        <div className="page-shell">
          <EmptyState page title="No project here" description="It may have been removed, or the link is wrong." action={<Button to="/discover">Browse projects</Button>} />
          <ProjectSuggestions />
        </div>
        <Footer />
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
      setEditError("Title needs 5 to 120 characters");
      return;
    }
    if (description.length < 20 || description.length > 2000) {
      setEditError("Description needs 20 to 2000 characters");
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
      setEditing(false);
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
  const displayWaitlistCount = localWaitlistCount ?? project.waitlistCount;

  const loginPath = `/login?next=/projects/${project.id}`;
  const numbers = [
    [displayWaitlistCount, "waiting"],
    [localPayIntentCount ?? project.payIntentCount, "would pay"],
    [project.followerCount, "following"],
  ] as const;

  const canAskToJoin =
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
        <Link to="/discover" className="detail-back">All projects</Link>

        {editing ? (
          <div className="panel project-edit">
            <h1>Edit project</h1>
            <form onSubmit={handleUpdate} noValidate>
              {editError && <p className="form-error" role="alert">{editError}</p>}
              <div className="form-field">
                <label className="form-label" htmlFor="project-title">Title <span className="form-label-hint">5 to 120 characters</span></label>
                <input id="project-title" className="form-input" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} maxLength={120} aria-required="true" />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="project-desc">Description <span className="form-label-hint">20 to 2000 characters</span></label>
                <textarea id="project-desc" className="form-textarea" value={editDesc} onChange={(e) => setEditDesc(e.target.value)} rows={6} maxLength={2000} aria-required="true" />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="project-status">Status</label>
                <Select id="project-status" value={editStatus} options={EDITABLE_STATUSES} onChange={setEditStatus} />
              </div>
              <div className="project-edit-end">
                <Button type="submit" loading={updating}>Save changes</Button>
                <Button variant="outlined" onClick={() => setEditing(false)}>Cancel</Button>
                {project.status !== "ABANDONED" && <Button variant="ghost" destructive onClick={handleAbandon} loading={abandoning}>Abandon project</Button>}
              </div>
            </form>
          </div>
        ) : (
          <article className="detail-head">
            {displayWaitlistCount > 0 && <Threads count={displayWaitlistCount} className="project-threads" />}
            <div className="detail-head-main">
              <div className="project-name">
                <Avatar name={project.title} size="xl" square />
                <div>
                  <h1 className="detail-title">{project.title}</h1>
                  <p className="detail-meta">
                    <span>By <Link to={`/profile/${project.builder.id}`}>{project.builder.displayName}</Link></span>
                    <span>Started {shortDate(project.createdAt)}</span>
                    {project.status !== "ACTIVE" && <ProjectStatusBadge status={project.status} />}
                  </p>
                </div>
              </div>
              <p className="detail-text"><CodeText text={project.description} /></p>

              {(project.problem || project.idea) && (
                <dl className="detail-facts">
                  {project.problem && (
                    <div>
                      <dt className={`cat ${hueClass(project.problem.category ?? "other")}`}>{categoryLabel(project.problem.category) ?? "Problem"} problem it fixes</dt>
                      <dd>
                        <Link to={`/problems/${project.problemId}`}>{project.problem.title}</Link>
                        <span>{plural(project.problem.validationCount, "person has", "people have")} it</span>
                      </dd>
                    </div>
                  )}
                  {project.idea && (
                    <div>
                      <dt>Idea it started from</dt>
                      <dd>
                        {project.idea.title}
                        <span>{plural(project.idea.voteCount, "vote")}{project.idea.author && `, from ${project.idea.author.displayName}`}</span>
                      </dd>
                    </div>
                  )}
                </dl>
              )}

              <div className="detail-actions">
                {project.isBuilder && <Button onClick={startEdit}>Edit project</Button>}
                <FollowProjectButton projectId={project.id} isFollowing={project.isFollowing} isLoggedIn={isLoggedIn} isBuilder={project.isBuilder} />
                <ShareButton path={`/projects/${project.id}`} title={project.title} />
              </div>
            </div>

            <div className="detail-head-side">
              <p className="detail-number"><strong>{project.validationScore}</strong> {getScoreTier(project.validationScore).label}</p>
              {project.scoreBreakdown && <ScoreParts breakdown={project.scoreBreakdown} />}
              <ul className="project-numbers">
                {numbers.map(([value, label]) => <li key={label}><b>{value.toLocaleString("en-US")}</b> {label}</li>)}
              </ul>

              {project.isBuilder ? (
                <div className="project-want">
                  <h2>Who is waiting</h2>
                  <p>See who signed up, what they would pay, and what changed this month.</p>
                  <Button fullWidth to={`/projects/${project.id}/analytics`}>Open analytics</Button>
                </div>
              ) : project.status !== "ABANDONED" && (
                <div className="project-want">
                  <h2>Want this built?</h2>
                  <p>Leave your email. The builder sees the count and can tell you when it launches.</p>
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
                  {!isLoggedIn ? (
                    <Button variant="outlined" fullWidth to={loginPath}>Sign in to say you would pay</Button>
                  ) : localPayIntent ? (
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
                    <Button variant="outlined" fullWidth onClick={() => setPayIntentDialogOpen(true)}>I would pay for this</Button>
                  )}
                </div>
              )}
            </div>
          </article>
        )}

        <div className="detail-body">
          <div>
            <JoinRequestsList requests={project.pendingJoinRequests} projectId={project.id} />

            <section aria-labelledby="updates-title">
              <div className="detail-section-head">
                <h2 className="page-section-title" id="updates-title">Updates {project.updateCount > 0 && <span>{project.updateCount}</span>}</h2>
                {project.isBuilder && !posting && <Button onClick={() => setPosting(true)}>Post an update</Button>}
              </div>
              {posting && (
                <ProjectUpdateForm
                  projectId={project.id}
                  onClose={() => setPosting(false)}
                  onPosted={(u) => setTimelineUpdates((prev) => [u, ...(prev ?? project.updates)])}
                />
              )}
              <ProjectTimeline updates={timelineUpdates ?? project.updates} currentUserId={currentUser?.uid ?? null} />
            </section>
          </div>

          <aside className="detail-aside">
            <section>
              <h2>Who is building it</h2>
              <ul className="project-people">
                <li>
                  <Avatar name={project.builder.displayName} />
                  <div><Link to={`/profile/${project.builder.id}`}>{project.builder.displayName}</Link><br />Started the project</div>
                  {project.builder.bio && <p>{project.builder.bio}</p>}
                </li>
                {project.collaborators.map((c) => (
                  <li key={c.id}>
                    <Avatar name={c.displayName} />
                    <div><Link to={`/profile/${c.id}`}>{c.displayName}</Link><br />On the team</div>
                  </li>
                ))}
              </ul>
              {project.isCollaborator && (
                <div className="project-join">
                  <span className="member-badge">You are on the team</span>
                  <Button variant="outlined" size="sm" onClick={handleLeave} loading={leaving}>Leave</Button>
                </div>
              )}
              {showPending && (
                <div className="project-join" role="status">
                  <span className="join-request-status join-request-status--pending">Request sent</span>
                  <p className="detail-note"><Link to="/me/requests">See all your requests</Link></p>
                </div>
              )}
              {canAskToJoin && (
                <div className="project-join">
                  {isLoggedIn
                    ? <Button variant="outlined" onClick={() => setJoining(true)}>Ask to join</Button>
                    : <Button variant="outlined" to={loginPath}>Sign in to join</Button>}
                </div>
              )}
            </section>
            {project.scoreBreakdown && (
              <section>
                <h2>What the score is made of</h2>
                <ScoreRows breakdown={project.scoreBreakdown} />
              </section>
            )}
          </aside>
        </div>
      </div>

      {joining && <JoinRequestForm projectId={project.id} wasRejected={myRequest?.status === "REJECTED"} onClose={() => setJoining(false)} />}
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
      <Footer />
    </>
  );
}
