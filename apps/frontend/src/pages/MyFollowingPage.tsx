import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { AccountNav } from "../components/AccountNav";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { FollowProjectButton } from "../components/FollowProjectButton";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { ProjectDemandRow, ProjectDemandSkeleton, type TopProject } from "../components/ProjectDemandRow";
import { ProjectSuggestions } from "../components/Suggestions";
import { GET_FOLLOWED_PROJECTS } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { plural } from "../lib/format";

const STATUS_ORDER: Record<string, number> = { ACTIVE: 0, PAUSED: 1, COMPLETED: 2, ABANDONED: 3 };

export function MyFollowingPage() {
  usePageTitle("Following");
  const { data, loading, error, refetch } = useQuery<{ followedProjects: TopProject[] }>(GET_FOLLOWED_PROJECTS, { fetchPolicy: "cache-and-network" });
  const [unfollowed, setUnfollowed] = useState<string[]>([]);

  const projects = (data?.followedProjects ?? [])
    .filter((p) => !unfollowed.includes(p.id))
    .sort((a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9));

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <AccountNav />
        <header className="page-head">
          <h1 className="page-title page-title--large">Following</h1>
          <p className="page-lede">You get a notification when one of these posts an update.</p>
        </header>

        {loading && !data ? (
          <ProjectDemandSkeleton rows={2} />
        ) : error && !data ? (
          <EmptyState title="Your projects did not load" description="Check your connection, then try again." action={{ label: "Try again", onClick: () => { refetch(); } }} />
        ) : projects.length === 0 ? (
          <>
            <EmptyState
              title="You do not follow a project"
              description="Follow one to hear when it ships something."
              action={<Button to="/discover">Browse projects</Button>}
            />
            <ProjectSuggestions />
          </>
        ) : (
          <div className="problem-list">
            {projects.map((p) => (
              <ProjectDemandRow
                key={p.id}
                project={p}
                foot={
                  <>
                    <FollowProjectButton
                      projectId={p.id}
                      isFollowing
                      isLoggedIn
                      isBuilder={false}
                      onUnfollowed={() => setUnfollowed((ids) => [...ids, p.id])}
                    />
                    <span>{p.updateCount > 0 ? `${plural(p.updateCount, "update")} so far` : "No updates yet"}</span>
                  </>
                }
              />
            ))}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}
