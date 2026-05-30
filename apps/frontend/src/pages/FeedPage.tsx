import "./FeedPage.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { ProblemCard } from "../components/ProblemCard";
import { EmptyState } from "../components/EmptyState";
import { Footer } from "../components/Footer";
import { GET_PROBLEMS } from "../graphql/queries";

type SortOrder = "TRENDING" | "LATEST" | "MOST_VALIDATED";

const SORT_LABELS: Record<SortOrder, string> = {
  TRENDING: "Trending",
  LATEST: "Latest",
  MOST_VALIDATED: "Most Validated",
};

export function FeedPage() {
  const navigate = useNavigate();
  const [sort, setSort] = useState<SortOrder>("TRENDING");
  const { data, loading, error } = useQuery(GET_PROBLEMS, {
    variables: { sort, limit: 25 },
  });

  const problems = (data as { problems: Parameters<typeof ProblemCard>[0]["problem"][] })?.problems;

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="feed-header">
          <h1>Problem Feed</h1>
          <p>Discover real problems. Validate what matters. Build what's needed.</p>
        </div>

        <div className="feed-controls">
          <div className="tab-bar">
            {(Object.keys(SORT_LABELS) as SortOrder[]).map((s) => (
              <button
                key={s}
                className={sort === s ? "active" : ""}
                onClick={() => setSort(s)}
              >
                {SORT_LABELS[s]}
              </button>
            ))}
          </div>
        </div>

        {error && <p className="error-msg">{error.message}</p>}

        {!loading && problems?.length === 0 ? (
          <EmptyState
            icon="💡"
            title="No problems yet"
            description="Be the first to post a problem the community can validate and build on."
            action={{ label: "Post a problem", onClick: () => navigate("/post") }}
          />
        ) : (
          <div className="problem-grid">
            {loading
              ? Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="skeleton-card">
                    <div className="skeleton" style={{ height: "0.8rem", width: "40%" }} />
                    <div className="skeleton" style={{ height: "1.2rem", width: "85%", marginTop: "0.5rem" }} />
                    <div className="skeleton" style={{ height: "0.9rem", width: "70%", marginTop: "0.4rem" }} />
                  </div>
                ))
              : problems?.map((p) => (
                  <ProblemCard key={p.id} problem={p} />
                ))}
          </div>
        )}
      </div>
      <Footer />
    </>
  );
}
