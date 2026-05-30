import "./ActivityFeedPage.css";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { EmptyState } from "../components/EmptyState";
import { ActivityFeedItem, FeedEntry } from "../components/ActivityFeedItem";
import { GET_ACTIVITY_FEED } from "../graphql/queries";

const PAGE_SIZE = 20;

type FeedData = { activityFeed: FeedEntry[] };

function FeedSkeleton() {
  return (
    <div className="activity-feed-list">
      {[0, 1, 2].map((i) => (
        <div key={i} className="activity-feed-item skeleton-card activity-feed-skeleton-item">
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

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="feed-layout">
          <div className="feed-page-header">
            <h1 className="feed-page-title">Activity Feed</h1>
            <p className="feed-page-subtitle">Updates from projects you follow</p>
          </div>

          {!initialLoaded && loading ? (
            <FeedSkeleton />
          ) : allEntries.length === 0 ? (
            <EmptyState
              icon="📡"
              title="Nothing here yet"
              description="Follow projects to see their updates here."
              action={
                <div className="empty-state-actions">
                  <Link to="/feed" className="btn-primary">Browse problems</Link>
                  <Link to="/builders" className="btn-ghost">Find builders</Link>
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
                  <button className="btn-ghost" onClick={loadMore} disabled={loading}>
                    {loading ? "Loading…" : "Load more"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}
