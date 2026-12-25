import "./FeedPage.css";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { EmptyState } from "../components/EmptyState";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { Pagination } from "../components/Pagination";
import { ProblemDemandRow, ProblemDemandSkeleton, type ProblemSummary } from "../components/ProblemDemandRow";
import { Select } from "../components/Select";
import { useAuth } from "../context/AuthContext";
import { GET_FEED_FACETS, GET_MY_TOPICS, GET_PROBLEMS, GET_PROBLEMS_COUNT, GET_TOP_VOTES } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { categoryLabel, hueClass, plural } from "../lib/format";

const SORTS = [
  { value: "TRENDING", label: "Trending" },
  { value: "LATEST", label: "Newest" },
  { value: "MOST_VALIDATED", label: "Most voted" },
] as const;

const PAGE_SIZE = 10;
type Facet = { name: string; count: number };

/** A filter opened from a link may not be in the list the server sends. Keep it visible so it can be cleared. */
function withActive(facets: Facet[], active: string | null): Facet[] {
  return !active || facets.some((f) => f.name === active) ? facets : [...facets, { name: active, count: 0 }];
}

export function FeedPage() {
  usePageTitle("Problems");
  const navigate = useNavigate();
  // Filters live in the address so a filtered feed can be shared or bookmarked.
  const [params, setParams] = useSearchParams();
  const sort = SORTS.find((s) => s.value === params.get("sort"))?.value ?? "TRENDING";
  const tag = params.get("tag");
  const category = params.get("category");
  const page = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);

  function update(changes: Record<string, string | null>) {
    const next = new URLSearchParams(params);
    next.delete("page");
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    setParams(next, { replace: true });
  }

  const filters = { sort, tag: tag ?? undefined, category: category ?? undefined };
  const { data, previousData, loading, error, refetch } = useQuery<{ problems: ProblemSummary[] }>(GET_PROBLEMS, {
    variables: { ...filters, limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE },
  });
  const { data: countData } = useQuery<{ problemsCount: number }>(GET_PROBLEMS_COUNT, { variables: filters });
  const { data: facetData } = useQuery<{ feedFacets: { tags: Facet[]; categories: Facet[] } }>(GET_FEED_FACETS);
  const { data: topData } = useQuery<{ problems: { id: string; validationCount: number }[] }>(GET_TOP_VOTES);

  const { currentUser } = useAuth();
  const { data: topicData } = useQuery<{ me: { interests: string[] } | null }>(GET_MY_TOPICS, { skip: !currentUser });
  const topics = topicData?.me?.interests ?? [];
  const categories = withActive(facetData?.feedFacets.categories ?? [], category);
  const tags = withActive(facetData?.feedFacets.tags ?? [], topics.includes(tag ?? "") ? null : tag).filter((t) => !topics.includes(t.name));

  const tagOptions = [
    { value: "", label: "Any tag" },
    ...topics.map((name) => ({ value: name, label: `#${name}`, count: facetData?.feedFacets.tags.find((t) => t.name === name)?.count, group: "Your topics" })),
    ...tags.map((t) => ({ value: t.name, label: `#${t.name}`, count: t.count || undefined, group: topics.length > 0 ? "Other tags" : undefined })),
  ];

  // While new results load, the old ones stay on screen, dimmed.
  const problems = (data ?? previousData)?.problems ?? [];
  const most = Math.max(1, topData?.problems[0]?.validationCount ?? 0, ...problems.map((p) => p.validationCount));
  const total = countData?.problemsCount;
  const filtered = Boolean(tag || category);

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <header className="page-head">
          <h1 className="page-title page-title--large">Problems</h1>
          <p className="page-lede">Vote for the ones you have. Open one to propose a fix.</p>
        </header>

        <div className="filter-pills" role="group" aria-label="Category">
          <button type="button" aria-pressed={!category} onClick={() => update({ category: null })}><span>All</span></button>
          {categories.map((c) => (
            <button key={c.name} type="button" aria-pressed={category === c.name} onClick={() => update({ category: category === c.name ? null : c.name })}>
              <span className={`cat ${hueClass(c.name)}`}>{categoryLabel(c.name)}</span>
              <span className="filter-pill-count">{c.count}</span>
            </button>
          ))}
        </div>

        <div className="list-bar">
          <div className="tabs" role="group" aria-label="Sort problems">
            {SORTS.map((s) => (
              <button key={s.value} type="button" className="tab" aria-pressed={sort === s.value} onClick={() => update({ sort: s.value })}>
                {s.label}
              </button>
            ))}
          </div>
          <span className="list-count" role="status">{total !== undefined && plural(total, "problem")}</span>
          {topics.length > 0 && <Link to="/welcome" className="feed-topics">Change topics</Link>}
          <Select ariaLabel="Tag" value={tag ?? ""} options={tagOptions} onChange={(name) => update({ tag: name || null })} />
        </div>

        {error ? (
          <EmptyState
            title="The feed did not load"
            description="The server did not answer. Check your connection and try again."
            action={{ label: "Try again", onClick: () => { refetch(); } }}
          />
        ) : loading && problems.length === 0 ? (
          <ProblemDemandSkeleton />
        ) : problems.length === 0 ? (
          filtered
            ? <EmptyState title="Nothing matches these filters" description="Try another category or tag." action={{ label: "Clear filters", onClick: () => update({ tag: null, category: null }) }} />
            : <EmptyState title="No problems posted yet" description="Post the first one and see who else has it." action={{ label: "Post a problem", onClick: () => navigate("/post") }} />
        ) : (
          <div className="problem-list feed-list" aria-busy={loading}>{problems.map((p) => <ProblemDemandRow key={p.id} problem={p} most={most} />)}</div>
        )}

        <Pagination
          page={page}
          totalPages={Math.ceil((total ?? 0) / PAGE_SIZE)}
          onPageChange={(p) => { update({ page: String(p) }); window.scrollTo({ top: 0 }); }}
        />
      </div>
      <Footer />
    </>
  );
}
