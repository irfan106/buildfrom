import "./ActivityFeedPage.css";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { EmptyState } from "../components/EmptyState";
import { ActivityFeedItem, FeedEntry } from "../components/ActivityFeedItem";
import { GET_ACTIVITY_FEED } from "../graphql/queries";

const PAGE_SIZE = 20;

type FeedData = { activityFeed: FeedEntry[] };

function FeedSkeleton() {
  return (
    <div className="activity-feed-list">
      {[0, 1, 2].map((i) => (
        <div key={i} className="activity-feed-item activity-feed-skeleton-item">
          <div className="skel-line skel-line--w-30 skel-mb" />
          <div className="skel-line skel-line--lg skel-line--w-75" />
          <div className="skel-line skel-line--w-full" />
          <div className="skel-line skel-line--w-60" />
        </div>
      ))}
    </div>
  );
}

export function ActivityFeedPage() {
  const [offset, setOffset] = useState(0);
  const [allEntries, setAllEntries] = useState<FeedEntry[]>([]);
  const [hasMore, setHasMore] = useState(true);
  const [initialLoaded, setInitialLoaded] = useState(false);

  const { data, loading, fetchMore } = useQuery(GET_ACTIVITY_FEED, {
    variables: { limit: PAGE_SIZE, offset: 0 },
    fetchPolicy: "cache-and-network",
  });

  useEffect(() => {
    const entries = (data as FeedData | undefined)?.activityFeed;
    if (entries) {
      setAllEntries(entries);
      setHasMore(entries.length === PAGE_SIZE);
      setInitialLoaded(true);
    }
  }, [data]);

  async function loadMore() {
    const nextOffset = offset + PAGE_SIZE;
    const result = await fetchMore({ variables: { limit: PAGE_SIZE, offset: nextOffset } });
    const newEntries = (result.data as FeedData).activityFeed;
    setAllEntries((prev) => [...prev, ...newEntries]);
    setOffset(nextOffset);
    setHasMore(newEntries.length === PAGE_SIZE);
  }

  const followedProjects = Array.from(
    new Map(allEntries.map((e) => [e.project.id, e.project])).values()
  );

  return (
    <>
      <Navbar />
      <div className="page-shell">

        {/* Hero */}
        <div className="activity-hero">
          <span className="section-pill">Activity</span>
          <h1 className="activity-hero-title">Activity Feed</h1>
          <p className="activity-hero-sub">
            Updates from projects you follow
            {followedProjects.length > 0 && (
              <> · <strong>{followedProjects.length}</strong> project{followedProjects.length !== 1 ? "s" : ""}</>
            )}
          </p>
        </div>

        <div className="activity-layout">
          {/* Main feed */}
          <main className="activity-main">
            {!initialLoaded && loading ? (
              <FeedSkeleton />
            ) : allEntries.length === 0 ? (
              <EmptyState
                icon="📡"
                title="Nothing here yet"
                description="Follow projects to see their updates here."
                action={
                  <div className="empty-state-actions">
                    <Button to="/feed">Browse problems</Button>
                    <Button variant="outlined" to="/builders">Find builders</Button>
                  </div>
                }
              />
            ) : (
              <>
                <div className="activity-feed-list">
                  {allEntries.map((entry) => (
                    <ActivityFeedItem
                      key={entry.update.id}
                      update={entry.update}
                      project={entry.project}
                    />
                  ))}
                </div>

                {hasMore && (
                  <div className="load-more-row">
                    <Button variant="outlined" onClick={loadMore} disabled={loading}>
                      {loading ? "Loading…" : "Load more"}
                    </Button>
                  </div>
                )}
              </>
            )}
          </main>

          {/* Sidebar */}
          <aside className="activity-sidebar">
            {followedProjects.length > 0 ? (
              <div className="activity-sidebar-card">
                <p className="activity-sidebar-title">Projects you follow</p>
                <ul className="activity-followed-list">
                  {followedProjects.map((p) => (
                    <li key={p.id}>
                      <Link to={`/projects/${p.id}`} className="activity-followed-link">
                        <span className={`activity-followed-status activity-followed-status--${p.status.toLowerCase()}`} />
                        {p.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <div className="activity-sidebar-card activity-sidebar-card--empty">
                <p className="activity-sidebar-title">No projects followed</p>
                <p className="activity-sidebar-empty-desc">
                  Browse validated problems to find projects worth following.
                </p>
                <Button variant="outlined" size="sm" to="/discover">
                  Discover projects →
                </Button>
              </div>
            )}

            <div className="activity-sidebar-card activity-sidebar-card--tip">
              <p className="activity-sidebar-title">What shows here?</p>
              <p className="activity-sidebar-tip-text">
                Milestone updates, launch announcements, and progress posts from builders whose projects you follow.
              </p>
            </div>
          </aside>
        </div>
      </div>
      <Footer />
    </>
  );
}
