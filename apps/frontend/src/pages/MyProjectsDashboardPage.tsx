import type { ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { AccountNav } from "../components/AccountNav";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { ProjectDemandRow, ProjectDemandSkeleton, type TopProject } from "../components/ProjectDemandRow";
import { ProblemSuggestions, ProjectSuggestions } from "../components/Suggestions";
import { GET_MY_COLLABORATIONS, GET_MY_PROJECTS } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { plural, shortDate } from "../lib/format";

type MyProject = TopProject & { pendingJoinRequests: { id: string }[] };

const QUIET_AFTER = 30 * 24 * 3_600_000;

/** The one thing worth doing next on a project of your own. */
function nextStep(p: MyProject): ReactNode {
  if (p.pendingJoinRequests.length > 0) {
    return <Button size="sm" to={`/projects/${p.id}`}>Answer {plural(p.pendingJoinRequests.length, "join request")}</Button>;
  }
  if (p.status !== "ACTIVE") return null;
  if (!p.lastUpdateAt) return <span>Followers have not heard from you yet. Post a first update.</span>;
  if (Date.now() - Date.parse(p.lastUpdateAt) > QUIET_AFTER) return <span>Quiet since {shortDate(p.lastUpdateAt)}. Tell followers what changed.</span>;
  return null;
}

/** Abandoned projects go last. */
function byStatus<T extends TopProject>(projects: T[]) {
  return [...projects].sort((a, b) => Number(a.status === "ABANDONED") - Number(b.status === "ABANDONED"));
}

export function MyProjectsDashboardPage() {
  usePageTitle("My projects");
  const [params, setParams] = useSearchParams();
  const started = useQuery<{ myProjects: MyProject[] }>(GET_MY_PROJECTS, { fetchPolicy: "cache-and-network" });
  const joined = useQuery<{ myCollaborations: TopProject[] }>(GET_MY_COLLABORATIONS, { fetchPolicy: "cache-and-network" });

  const mine = byStatus(started.data?.myProjects ?? []);
  const theirs = byStatus(joined.data?.myCollaborations ?? []);
  const showJoined = params.get("show") === "joined";
  const { data, loading, error, refetch } = showJoined ? joined : started;

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <AccountNav />
        <header className="page-head"><h1 className="page-title page-title--large">My projects</h1></header>

        <div className="list-bar">
          <div className="tabs" role="group" aria-label="Which projects">
            <button type="button" className="tab" aria-pressed={!showJoined} onClick={() => setParams({}, { replace: true })}>
              Started by me<span className="tab-count">{mine.length}</span>
            </button>
            <button type="button" className="tab" aria-pressed={showJoined} onClick={() => setParams({ show: "joined" }, { replace: true })}>
              Joined<span className="tab-count">{theirs.length}</span>
            </button>
          </div>
        </div>

        {loading && !data ? (
          <ProjectDemandSkeleton rows={2} />
        ) : error && !data ? (
          <EmptyState title="Your projects did not load" description="Check your connection, then try again." action={{ label: "Try again", onClick: () => { refetch(); } }} />
        ) : showJoined ? (
          theirs.length === 0 ? (
            <>
              <EmptyState title="You have not joined a project" description="Ask to join from any project page. The builder decides who comes in." action={<Button to="/discover">Browse projects</Button>} />
              <ProjectSuggestions />
            </>
          ) : (
            <div className="problem-list">{theirs.map((p) => <ProjectDemandRow key={p.id} project={p} />)}</div>
          )
        ) : mine.length === 0 ? (
          <>
            <EmptyState title="You have not started a project" description="Open a problem, pick an idea and choose Claim and build." action={<Button to="/feed">Browse problems</Button>} />
            <ProblemSuggestions />
          </>
        ) : (
          <div className="problem-list">
            {mine.map((p) => (
              <ProjectDemandRow
                key={p.id}
                project={p}
                foot={<><Button size="sm" variant="outlined" to={`/projects/${p.id}/analytics`} aria-label={`Analytics for ${p.title}`}>Analytics</Button>{nextStep(p)}</>}
              />
            ))}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}
