import "../components/ProblemDemandRow.css";
import "../components/ProjectDemandRow.css";
import "./MyJoinRequestsPage.css";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { AccountNav } from "../components/AccountNav";
import { Avatar } from "../components/Avatar";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { ProjectDemandSkeleton } from "../components/ProjectDemandRow";
import { ProjectStatusBadge } from "../components/ProjectStatusBadge";
import { ProjectSuggestions } from "../components/Suggestions";
import { GET_MY_JOIN_REQUESTS } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { hueClass, shortDate } from "../lib/format";

type JoinRequest = {
  id: string;
  status: string;
  message: string;
  createdAt: string;
  resolvedAt?: string | null;
  project?: {
    id: string;
    title: string;
    status: string;
    builder?: { id: string; displayName: string } | null;
    problem?: { id: string; title: string; category?: string | null } | null;
  } | null;
};

const ANSWERS: Record<string, string> = { PENDING: "Waiting", ACCEPTED: "Accepted", REJECTED: "Declined" };

function RequestRow({ request: { project, status, message, createdAt, resolvedAt } }: { request: JoinRequest }) {
  return (
    <article className="demand-row demand-row--project">
      <div className="demand-row-body">
        <div className="project-demand-head">
          <Avatar name={project?.title ?? "?"} size="lg" square />
          <div>
            <h2>{project ? <Link to={`/projects/${project.id}`}>{project.title}</Link> : "Deleted project"}</h2>
            <p className="demand-row-meta">
              {project?.builder && <span>By {project.builder.displayName}</span>}
              {project && project.status !== "ACTIVE" && <ProjectStatusBadge status={project.status} />}
            </p>
          </div>
        </div>
        <p className="request-message">{message}</p>
        {project?.problem && (
          <p className="project-demand-problem project-demand-foot">
            Fixes <Link to={`/problems/${project.problem.id}`} className={`cat ${hueClass(project.problem.category ?? "other")}`}>{project.problem.title}</Link>
          </p>
        )}
      </div>
      <ol className="request-steps">
        <li><strong>Sent</strong>{shortDate(createdAt)}</li>
        <li className={`is-${status.toLowerCase()}`}>
          <strong>{ANSWERS[status] ?? status}</strong>
          {resolvedAt ? shortDate(resolvedAt) : `for ${project?.builder?.displayName ?? "the builder"} to answer`}
        </li>
      </ol>
    </article>
  );
}

export function MyJoinRequestsPage() {
  usePageTitle("Join requests");
  const [params, setParams] = useSearchParams();
  const { data, loading, error, refetch } = useQuery<{ myJoinRequests: JoinRequest[] }>(GET_MY_JOIN_REQUESTS, { fetchPolicy: "cache-and-network" });

  const all = data?.myJoinRequests ?? [];
  const answers = Object.keys(ANSWERS).filter((s) => all.some((r) => r.status === s));
  const answer = answers.find((s) => s === params.get("answer")) ?? "";
  const requests = answer ? all.filter((r) => r.status === answer) : all;

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <AccountNav />
        <header className="page-head">
          <h1 className="page-title page-title--large">Join requests</h1>
          <p className="page-lede">Projects you asked to work on. You get a notification when the builder answers.</p>
        </header>

        {loading && !data ? (
          <ProjectDemandSkeleton rows={2} />
        ) : error && !data ? (
          <EmptyState title="Your requests did not load" description="Check your connection, then try again." action={{ label: "Try again", onClick: () => { refetch(); } }} />
        ) : all.length === 0 ? (
          <>
            <EmptyState
              title="You have not asked to join a project"
              description="Find one you want to work on and tell the builder what you would bring."
              action={<Button to="/discover">Browse projects</Button>}
            />
            <ProjectSuggestions />
          </>
        ) : (
          <>
            {answers.length > 1 && (
              <div className="list-bar">
                <div className="tabs" role="group" aria-label="Filter by answer">
                  {["", ...answers].map((s) => (
                    <button key={s} type="button" className="tab" aria-pressed={answer === s} onClick={() => setParams(s ? { answer: s } : {}, { replace: true })}>
                      {s ? ANSWERS[s] : "All"}<span className="tab-count">{s ? all.filter((r) => r.status === s).length : all.length}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="problem-list">{requests.map((r) => <RequestRow key={r.id} request={r} />)}</div>
          </>
        )}
      </div>
      <Footer />
    </>
  );
}
