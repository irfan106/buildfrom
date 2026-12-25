import "./SearchResultsPage.css";
import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { BuilderCard, type ListedBuilder } from "../components/BuilderCard";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { ProblemDemandRow, ProblemDemandSkeleton, type ProblemSummary } from "../components/ProblemDemandRow";
import { ProjectDemandRow, type TopProject } from "../components/ProjectDemandRow";
import { GET_FEED_FACETS, GET_TOP_VOTES, SEARCH_ALL } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { categoryLabel, hueClass, plural } from "../lib/format";

type SearchData = { searchAll: { problems: ProblemSummary[]; projects: TopProject[]; builders: ListedBuilder[] } };

const TYPES = [
  { id: "problems", label: "Problems", preview: 3 },
  { id: "projects", label: "Projects", preview: 3 },
  { id: "builders", label: "Builders", preview: 4 },
] as const;
type TypeId = (typeof TYPES)[number]["id"];

function SearchBox({ initial, onSearch }: { initial: string; onSearch: (q: string) => void }) {
  const [text, setText] = useState(initial);
  function submit(e: FormEvent) {
    e.preventDefault();
    if (text.trim()) onSearch(text.trim());
  }
  return (
    <form className="search-box" role="search" onSubmit={submit}>
      <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder="Billing, onboarding, a name" aria-label="Search problems, projects and builders" autoFocus={!initial} />
      <Button type="submit">Search</Button>
    </form>
  );
}

/** Somewhere to go when there is nothing to show. */
function Categories() {
  const { data } = useQuery<{ feedFacets: { categories: { name: string; count: number }[] } }>(GET_FEED_FACETS);
  const categories = data?.feedFacets.categories ?? [];
  if (categories.length === 0) return null;
  return (
    <section className="search-group">
      <h2>Or browse a category</h2>
      <div className="filter-pills">
        {categories.map((c) => (
          <Link key={c.name} to={`/feed?category=${encodeURIComponent(c.name)}`}>
            <span className={`cat ${hueClass(c.name)}`}>{categoryLabel(c.name)}</span>
            <span className="filter-pill-count">{c.count}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function SearchResultsPage() {
  const [params, setParams] = useSearchParams();
  const q = (params.get("q") ?? "").trim();
  usePageTitle(q ? `Search: ${q}` : "Search");

  const { data, loading, error, refetch } = useQuery<SearchData>(SEARCH_ALL, { variables: { query: q, limit: 50 }, skip: !q });
  const { data: topData } = useQuery<{ problems: { validationCount: number }[] }>(GET_TOP_VOTES, { skip: !q });
  const { problems = [], projects = [], builders = [] } = data?.searchAll ?? {};
  const counts = { problems: problems.length, projects: projects.length, builders: builders.length };
  const total = counts.problems + counts.projects + counts.builders;
  const found = TYPES.filter((t) => counts[t.id] > 0);
  const type = found.find((t) => t.id === params.get("type"))?.id ?? null;
  const most = Math.max(1, topData?.problems[0]?.validationCount ?? 0, ...problems.map((p) => p.validationCount));

  function pick(next: TypeId | null) {
    setParams(next ? { q, type: next } : { q }, { replace: true });
  }

  function list(id: TypeId, limit: number): ReactNode {
    if (id === "problems") return <div className="problem-list">{problems.slice(0, limit).map((p) => <ProblemDemandRow key={p.id} problem={p} most={most} query={q} />)}</div>;
    if (id === "projects") return <div className="problem-list">{projects.slice(0, limit).map((p) => <ProjectDemandRow key={p.id} project={p} query={q} />)}</div>;
    return <div className="builder-cards">{builders.slice(0, limit).map((b) => <BuilderCard key={b.userId} builder={b} query={q} />)}</div>;
  }

  const searching = Boolean(q) && loading && !data;
  const title = !q ? "Search" : data ? `${plural(total, "result")} for “${q}”` : `Results for “${q}”`;

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <header className="page-head">
          <h1 className="page-title page-title--large search-title">{title}</h1>
          <SearchBox key={q} initial={q} onSearch={(next) => setParams({ q: next })} />
        </header>

        {!q ? (
          <Categories />
        ) : searching ? (
          <ProblemDemandSkeleton rows={4} />
        ) : error && !data ? (
          <EmptyState title="Search did not load" description="Check your connection, then try again." action={{ label: "Try again", onClick: () => { refetch(); } }} />
        ) : total === 0 ? (
          <>
            <EmptyState
              title="Nothing matched"
              description="Try fewer or shorter words. If nobody has posted the problem yet, you can."
              action={<Button to={`/post?title=${encodeURIComponent(q)}`}>Post this problem</Button>}
            />
            <Categories />
          </>
        ) : (
          <>
            {found.length > 1 && (
              <div className="tabs" role="group" aria-label="Type of result">
                <button type="button" className="tab" aria-pressed={!type} onClick={() => pick(null)}>All<span className="tab-count">{total}</span></button>
                {found.map((t) => (
                  <button key={t.id} type="button" className="tab" aria-pressed={type === t.id} onClick={() => pick(t.id)}>
                    {t.label}<span className="tab-count">{counts[t.id]}</span>
                  </button>
                ))}
              </div>
            )}
            {found.filter((t) => !type || t.id === type).map((t) => {
              const alone = Boolean(type) || found.length === 1;
              return (
                <section key={t.id} className="search-group">
                  {alone ? <h2 className="sr-only">{t.label}</h2> : (
                    <div className="search-group-head">
                      <h2>{t.label}</h2>
                      {counts[t.id] > t.preview && <button type="button" onClick={() => { pick(t.id); window.scrollTo({ top: 0 }); }}>Show all {counts[t.id]}</button>}
                    </div>
                  )}
                  {list(t.id, alone ? Infinity : t.preview)}
                </section>
              );
            })}
          </>
        )}
      </div>
      <Footer />
    </>
  );
}
