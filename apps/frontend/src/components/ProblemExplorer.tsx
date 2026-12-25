import "./ProblemExplorer.css";
import { useEffect, useState, type MouseEvent } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { GET_FEED_FACETS, GET_PROBLEMS, GET_SIMILAR_PROBLEMS } from "../graphql/queries";
import { useCountUp } from "../hooks/useCountUp";
import { categoryLabel, hueClass, plural } from "../lib/format";
import { Button } from "./Button";
import { VoteButton } from "./ProblemActions";
import type { ProblemSummary } from "./ProblemDemandRow";
import { SilkMeter } from "./SilkMeter";

const MIN_QUERY = 3;
const ROWS = 6;
const MAX_CATEGORIES = 9;

type Facet = { name: string; count: number };
type Props = { top: ProblemSummary[]; loading: boolean; failed: boolean; total?: number };

function Detail({ problem, most }: { problem: ProblemSummary; most: number }) {
  const count = useCountUp(problem.validationCount);
  const share = Math.round((problem.validationCount / most) * 100);
  return (
    <div className="explorer-detail">
      {problem.category && <span className={`cat ${hueClass(problem.category)}`}>{categoryLabel(problem.category)}</span>}
      <h2><Link to={`/problems/${problem.id}`}>{problem.title}</Link></h2>
      <p className="explorer-desc">{problem.description}</p>
      <p className="explorer-count"><strong>{count.toLocaleString("en-US")}</strong> {problem.validationCount === 1 ? "person has" : "people have"} this problem</p>
      <progress className="demand-bar" value={problem.validationCount} max={most} aria-label="Votes compared with the top problem" />
      <p className="explorer-share">{share >= 100 ? "The most voted problem so far" : `${share}% of the votes the top problem has`}</p>
      <VoteButton problemId={problem.id} count={problem.validationCount} mine={problem.myValidation} wide />
      <Link to={`/problems/${problem.id}`} className="explorer-open">See details and {plural(problem.commentCount, "comment")}</Link>
    </div>
  );
}

/** The product in one panel: search or filter problems, pick one, see the demand, vote. */
export function ProblemExplorer({ top, loading, failed, total }: Props) {
  const [text, setText] = useState("");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string | null>(null);
  const [pickedId, setPickedId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setQuery(text.trim()), 300);
    return () => clearTimeout(timer);
  }, [text]);

  const searching = query.length >= MIN_QUERY;
  const search = useQuery<{ similarProblems: ProblemSummary[] }>(GET_SIMILAR_PROBLEMS, { variables: { text: query, limit: ROWS }, skip: !searching });
  const filter = useQuery<{ problems: ProblemSummary[] }>(GET_PROBLEMS, { variables: { sort: "MOST_VALIDATED", limit: ROWS, offset: 0, category }, skip: !category });
  const { data: facetData } = useQuery<{ feedFacets: { categories: Facet[] } }>(GET_FEED_FACETS);

  const active = searching ? search : category ? filter : { loading, error: failed };
  const problems = (
    searching ? (search.data ?? search.previousData)?.similarProblems
    : category ? (filter.data ?? filter.previousData)?.problems
    : top
  )?.slice(0, ROWS) ?? [];
  const most = Math.max(1, top[0]?.validationCount ?? 0, ...problems.map((p) => p.validationCount));
  const picked = problems.find((p) => p.id === pickedId) ?? problems[0];
  const nothing = searching && !search.loading && !search.error && problems.length === 0;

  function pickCategory(name: string | null) {
    setCategory(name);
    setText("");
    setQuery("");
  }

  /** Wide screens preview the problem in place; on phones, and for new tabs, the link just works. */
  function preview(e: MouseEvent, id: string) {
    if (e.ctrlKey || e.metaKey || e.shiftKey || !window.matchMedia("(min-width: 921px)").matches) return;
    e.preventDefault();
    setPickedId(id);
  }

  return (
    <section className="explorer" aria-label="Explore problems">
      <div className="explorer-side">
        <button type="button" aria-pressed={!category && !searching} onClick={() => pickCategory(null)}>All problems {total !== undefined && <span>{total}</span>}</button>
        {(facetData?.feedFacets.categories ?? []).slice(0, MAX_CATEGORIES).map((c) => (
          <button key={c.name} type="button" aria-pressed={category === c.name && !searching} onClick={() => pickCategory(c.name)}>
            {categoryLabel(c.name)} <span>{c.count}</span>
          </button>
        ))}
      </div>

      <div className="explorer-main">
        <div className="explorer-search">
          <svg width="17" height="17" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
            <circle cx="7" cy="7" r="4.8" /><path d="M10.6 10.6L14 14" />
          </svg>
          <input
            type="search"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Describe a problem, like “billing” or “onboarding”"
            aria-label="Describe a problem to see who else has it"
            maxLength={100}
          />
        </div>
        <p className="sr-only" role="status">{searching && !search.loading && !search.error ? `${plural(problems.length, "problem")} found` : ""}</p>

        {active.error ? (
          <p className="explorer-note">The problems did not load. Check your connection and reload the page.</p>
        ) : nothing ? (
          <div className="explorer-note">
            <p><strong>Nobody has posted this yet.</strong></p>
            <p>Post it as “{query}” and find out who else has it.</p>
            <Button to={`/post?title=${encodeURIComponent(query)}`}>Post this problem</Button>
          </div>
        ) : (
          <ul>
            {active.loading && problems.length === 0 && Array.from({ length: ROWS }, (_, i) => (
              <li key={i} className="explorer-row" aria-hidden="true"><span className="skeleton skel-line--lg" /><span className="skeleton skel-line skel-line--w-75" /></li>
            ))}
            {problems.map((p) => (
              <li key={p.id}>
                <Link to={`/problems/${p.id}`} className="explorer-row" aria-current={p.id === picked?.id} onClick={(e) => preview(e, p.id)}>
                  <span className="explorer-title">{p.title}</span>
                  <b>{p.validationCount.toLocaleString("en-US")}<span className="sr-only"> votes</span></b>
                  <SilkMeter value={p.validationCount} max={most} />
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link to={category && !searching ? `/feed?category=${encodeURIComponent(category)}` : "/feed"} className="explorer-all">
          {category && !searching ? `See all in ${categoryLabel(category)}` : "See all problems"}
        </Link>
      </div>

      {picked && !nothing ? <Detail problem={picked} most={most} /> : <div className="explorer-detail" />}
    </section>
  );
}
