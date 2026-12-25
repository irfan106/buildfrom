import "./ActivityFeedPage.css";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { AccountNav } from "../components/AccountNav";
import { Avatar } from "../components/Avatar";
import { Button } from "../components/Button";
import { CodeText } from "../components/CodeText";
import { EmptyState } from "../components/EmptyState";
import { Footer } from "../components/Footer";
import { ListSkeleton } from "../components/ListSkeleton";
import { MilestoneTypeBadge, type UpdateType } from "../components/MilestoneTypeBadge";
import { Navbar } from "../components/Navbar";
import type { TopProject } from "../components/ProjectDemandRow";
import { ProjectSuggestions } from "../components/Suggestions";
import { GET_ACTIVITY_FEED, GET_FOLLOWED_PROJECTS } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { plural, relativeTime } from "../lib/format";

const PAGE_SIZE = 20;

type FeedEntry = {
  update: {
    id: string;
    type: UpdateType;
    title: string;
    body: string;
    createdAt: string;
    author?: { id: string; displayName: string } | null;
  };
  project: { id: string; title: string };
};
type FeedData = { activityFeed: FeedEntry[] };

function Entry({ update, project }: FeedEntry) {
  return (
    <article className="update-entry">
      <Avatar name={project.title} size="lg" square />
      <div className="update-entry-box">
        <p className="update-entry-meta">
          <Link to={`/projects/${project.id}`}>{project.title}</Link>
          {update.type !== "GENERIC" && <MilestoneTypeBadge type={update.type} />}
          {update.author && <span>{update.author.displayName}</span>}
          <time dateTime={update.createdAt}>{relativeTime(update.createdAt)}</time>
        </p>
        <h2><Link to={`/projects/${project.id}/updates/${update.id}`}>{update.title}</Link></h2>
        <p className="update-entry-text"><CodeText text={update.body} /></p>
      </div>
    </article>
  );
}

export function ActivityFeedPage() {
  usePageTitle("Updates");
  const [entries, setEntries] = useState<FeedEntry[] | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [projectId, setProjectId] = useState<string | null>(null);

  const { data, loading, error, refetch, fetchMore } = useQuery<FeedData>(GET_ACTIVITY_FEED, {
    variables: { limit: PAGE_SIZE, offset: 0 },
    fetchPolicy: "cache-and-network",
  });
  const { data: followed } = useQuery<{ followedProjects: TopProject[] }>(GET_FOLLOWED_PROJECTS);
  const projects = followed?.followedProjects ?? [];

  useEffect(() => {
    if (!data) return;
    setEntries(data.activityFeed);
    setHasMore(data.activityFeed.length === PAGE_SIZE);
  }, [data]);

  async function loadMore() {
    setLoadingMore(true);
    try {
      const result = await fetchMore({ variables: { limit: PAGE_SIZE, offset: entries?.length ?? 0 } });
      const next = result.data?.activityFeed ?? [];
      setEntries((prev) => [...(prev ?? []), ...next]);
      setHasMore(next.length === PAGE_SIZE);
    } finally {
      setLoadingMore(false);
    }
  }

  const shown = (entries ?? []).filter((e) => !projectId || e.project.id === projectId);

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <AccountNav />
        <header className="page-head">
          <h1 className="page-title page-title--large">Updates</h1>
          <p className="page-lede">News from the projects you follow, newest first.</p>
        </header>

        {!entries && loading ? (
          <ListSkeleton />
        ) : error && !entries ? (
          <EmptyState title="Updates did not load" description="Check your connection, then try again." action={{ label: "Try again", onClick: () => refetch() }} />
        ) : !entries?.length ? (
          <>
            <EmptyState
              title={projects.length > 0 ? "Nothing posted yet" : "You do not follow a project"}
              description={projects.length > 0
                ? `You follow ${plural(projects.length, "project")}. Their news shows up here.`
                : "Follow one and its news shows up here."}
              action={<Button to="/discover">Browse projects</Button>}
            />
            {projects.length === 0 && <ProjectSuggestions />}
          </>
        ) : (
          <div className="updates">
            <div>
              {shown.map((entry) => <Entry key={entry.update.id} {...entry} />)}
              {shown.length === 0 && (
                <EmptyState title="No updates from this project" description={hasMore ? "There may be some further back." : "It has not posted any yet."} action={{ label: "Show all projects", onClick: () => setProjectId(null) }} />
              )}
              {hasMore && (
                <div className="page-actions">
                  <Button variant="outlined" onClick={loadMore} loading={loadingMore}>Show older updates</Button>
                </div>
              )}
            </div>
            {projects.length > 0 && (
              <aside className="updates-side">
                <h2>Projects you follow</h2>
                <ul>
                  {projects.map((p) => (
                    <li key={p.id}>
                      <button type="button" aria-pressed={projectId === p.id} onClick={() => setProjectId(projectId === p.id ? null : p.id)}>
                        <Avatar name={p.title} square />
                        <span><strong>{p.title}</strong><small>{p.updateCount > 0 ? plural(p.updateCount, "update") : "No updates yet"}</small></span>
                      </button>
                    </li>
                  ))}
                </ul>
              </aside>
            )}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}
