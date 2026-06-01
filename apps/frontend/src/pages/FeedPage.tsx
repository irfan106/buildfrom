import "./FeedPage.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { ProblemCard } from "../components/ProblemCard";
import { Pagination } from "../components/Pagination";
import { EmptyState } from "../components/EmptyState";
import { Footer } from "../components/Footer";
import { GET_PROBLEMS, GET_PROBLEMS_COUNT, GET_FEATURED_PROBLEMS } from "../graphql/queries";

type SortOrder = "TRENDING" | "LATEST" | "MOST_VALIDATED";

const SORT_LABELS: Record<SortOrder, string> = {
  TRENDING: "Trending",
  LATEST: "Latest",
  MOST_VALIDATED: "Most Validated",
};

const POPULAR_TAGS = [
  "saas", "ai", "productivity", "devtools", "b2b",
  "automation", "mvp", "community", "marketplace", "fintech",
];

const CATEGORIES = ["SaaS", "Productivity", "Community", "Validation", "Other"];
const PAGE_SIZE = 10;

export function FeedPage() {
  const navigate = useNavigate();
  const [sort, setSort] = useState<SortOrder>("TRENDING");
  const [page, setPage] = useState(1);
  const [activeTag, setActiveTag] = useState<string | null>(null);

  const { data, loading, error } = useQuery(GET_PROBLEMS, {
    variables: { sort, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE, tag: activeTag ?? undefined },
  });

  const { data: countData } = useQuery(GET_PROBLEMS_COUNT, {
    variables: { sort, tag: activeTag ?? undefined },
  });

  const { data: featuredData } = useQuery(GET_FEATURED_PROBLEMS, { variables: { limit: 1 } });
  const featuredProblem = (featuredData as { featuredProblems: { id: string; title: string; description: string; category?: string | null; validationCount: number }[] } | undefined)?.featuredProblems?.[0] ?? null;

  const problems = (data as { problems: Parameters<typeof ProblemCard>[0]["problem"][] })?.problems;
  const total: number = (countData as { problemsCount: number })?.problemsCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  function handleSortChange(s: SortOrder) {
    setSort(s);
    setPage(1);
  }

  function handleTagToggle(tag: string) {
    setActiveTag((t) => (t === tag ? null : tag));
    setPage(1);
  }

  function handlePageChange(p: number) {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="feed-header">
          <h1>Problem Feed</h1>
          <p>Real problems, validated by the community. Find what's worth building.</p>
        </div>

        <div className="problems-feed-layout">
          <main className="feed-main">
            {featuredProblem && (
              <a className="feed-featured-banner" href={`/problems/${featuredProblem.id}`}>
                <span className="feed-featured-label">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z"/>
                  </svg>
                  Editor's Pick
                </span>
                <span className="feed-featured-title">{featuredProblem.title}</span>
                {featuredProblem.category && (
                  <span className="feed-featured-cat">{featuredProblem.category}</span>
                )}
                <span className="feed-featured-votes">▲ {featuredProblem.validationCount}</span>
                <span className="feed-featured-arrow">→</span>
              </a>
            )}

            <div className="feed-controls">
              <div className="tab-bar">
                {(Object.keys(SORT_LABELS) as SortOrder[]).map((s) => (
                  <button
                    key={s}
                    className={sort === s ? "active" : ""}
                    onClick={() => handleSortChange(s)}
                  >
                    {SORT_LABELS[s]}
                  </button>
                ))}
              </div>
              {total > 0 && (
                <span className="feed-count">{total} problems</span>
              )}
            </div>

            <div className="feed-tag-filters" role="group" aria-label="Filter by tag">
              <button
                className={`feed-tag-chip${!activeTag ? " feed-tag-chip--active" : ""}`}
                onClick={() => { setActiveTag(null); setPage(1); }}
              >
                All
              </button>
              {POPULAR_TAGS.map((tag) => (
                <button
                  key={tag}
                  className={`feed-tag-chip${activeTag === tag ? " feed-tag-chip--active" : ""}`}
                  onClick={() => handleTagToggle(tag)}
                >
                  #{tag}
                </button>
              ))}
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
              <>
                <div className="problem-grid">
                  {loading
                    ? Array.from({ length: PAGE_SIZE }).map((_, i) => (
                        <div key={i} className="lp-fcard lp-fcard--skel">
                          <div className="skeleton lp-fcard-skel-tag" />
                          <div className="skeleton lp-fcard-skel-title" />
                          <div className="skeleton lp-fcard-skel-desc" />
                        </div>
                      ))
                    : problems?.map((p) => (
                        <ProblemCard key={p.id} problem={p} />
                      ))}
                </div>

                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              </>
            )}
          </main>

          <aside className="feed-sidebar">
            <div className="sidebar-card sidebar-cta-card">
              <p className="sidebar-cta-label">Got a problem?</p>
              <p className="sidebar-cta-heading">Post it. Let the community decide if it's worth building.</p>
              <p className="sidebar-cta-body">Under 2 minutes. Free forever.</p>
              <button
                type="button"
                className="sidebar-cta-btn"
                onClick={() => navigate("/post")}
              >
                Post a problem →
              </button>
            </div>

            <div className="sidebar-card">
              <h3 className="sidebar-heading">Categories</h3>
              <div className="sidebar-categories">
                {CATEGORIES.map((cat) => (
                  <span key={cat} className="sidebar-cat-pill">{cat}</span>
                ))}
              </div>
            </div>

            <div className="sidebar-card">
              <h3 className="sidebar-heading">How it works</h3>
              <ol className="sidebar-steps">
                <li><span className="sidebar-step-n">1</span>Post a real problem you face</li>
                <li><span className="sidebar-step-n">2</span>Community validates with upvotes</li>
                <li><span className="sidebar-step-n">3</span>Builders propose ideas</li>
                <li><span className="sidebar-step-n">4</span>Best idea gets shipped</li>
              </ol>
            </div>
          </aside>
        </div>
      </div>
      <Footer />
    </>
  );
}
