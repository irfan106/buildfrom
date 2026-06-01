import "./SearchResultsPage.css";
import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { SEARCH_ALL } from "../graphql/queries";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";

type Tab = "all" | "problems" | "projects" | "builders";

export function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const [tab, setTab] = useState<Tab>("all");

  const { data, loading } = useQuery(SEARCH_ALL, {
    variables: { query: q, limit: 10 },
    skip: !q.trim(),
  });

  const result = (data as any)?.searchAll;
  const problems: any[] = result?.problems ?? [];
  const projects: any[] = result?.projects ?? [];
  const builders: any[] = result?.builders ?? [];
  const total = problems.length + projects.length + builders.length;

  const tabs: { id: Tab; label: string; count: number }[] = [
    { id: "all",      label: "All",      count: total },
    { id: "problems", label: "Problems", count: problems.length },
    { id: "projects", label: "Projects", count: projects.length },
    { id: "builders", label: "Builders", count: builders.length },
  ];

  const showProblems = tab === "all" || tab === "problems";
  const showProjects = tab === "all" || tab === "projects";
  const showBuilders = tab === "all" || tab === "builders";

  return (
    <>
      <Navbar />
      <div className="page-shell sr-shell">

        <div className="sr-header">
          {q ? (
            <>
              <span className="section-pill">Search</span>
              <h1 className="sr-heading">
                {loading ? "Searching…" : total === 0 ? "No results" : `Results for`}{" "}
                {!loading && <span className="sr-query">"{q}"</span>}
              </h1>
              {!loading && total > 0 && (
                <p className="sr-meta">{total} result{total !== 1 ? "s" : ""} across problems, projects, and builders</p>
              )}
            </>
          ) : (
            <>
              <span className="section-pill">Search</span>
              <h1 className="sr-heading">What are you looking for?</h1>
              <p className="sr-meta">Use the search bar in the navbar to get started.</p>
            </>
          )}
        </div>

        {q && !loading && total > 0 && (
          <div className="sr-tabs" role="tablist">
            {tabs.map((t) => (
              <button
                key={t.id}
                role="tab"
                aria-selected={tab === t.id}
                className={`sr-tab${tab === t.id ? " sr-tab--active" : ""}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
                {t.count > 0 && <span className="sr-tab-count">{t.count}</span>}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="sr-loading">
            {[1,2,3].map((n) => <div key={n} className="sr-skeleton" />)}
          </div>
        )}

        {!loading && q && total === 0 && (
          <div className="sr-empty">
            <p className="sr-empty-head">Nothing matched "{q}"</p>
            <p className="sr-empty-sub">Try different keywords, or browse the feed.</p>
            <Link to="/feed" className="sr-empty-link">Browse the feed →</Link>
          </div>
        )}

        <div className="sr-results">
          {showProblems && problems.length > 0 && (
            <section className="sr-section">
              {tab === "all" && <h2 className="sr-section-head">Problems</h2>}
              <ul className="sr-list">
                {problems.map((p: any) => (
                  <li key={p.id}>
                    <Link to={`/problems/${p.id}`} className="sr-card">
                      <div className="sr-card-top">
                        {p.category && <span className="sr-card-tag">{p.category}</span>}
                        <span className="sr-card-meta">{p.validationCount} validations · {p.commentCount} comments</span>
                      </div>
                      <h3 className="sr-card-title">{p.title}</h3>
                      <p className="sr-card-desc">{p.description}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {showProjects && projects.length > 0 && (
            <section className="sr-section">
              {tab === "all" && <h2 className="sr-section-head">Projects</h2>}
              <ul className="sr-list">
                {projects.map((p: any) => (
                  <li key={p.id}>
                    <Link to={`/projects/${p.id}`} className="sr-card">
                      <div className="sr-card-top">
                        <span className="sr-card-tag">{p.status?.toLowerCase()}</span>
                        <span className="sr-card-meta">by {p.builder?.displayName ?? "Unknown"}</span>
                      </div>
                      <h3 className="sr-card-title">{p.title}</h3>
                      {p.description && <p className="sr-card-desc">{p.description}</p>}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {showBuilders && builders.length > 0 && (
            <section className="sr-section">
              {tab === "all" && <h2 className="sr-section-head">Builders</h2>}
              <ul className="sr-list sr-list--builders">
                {builders.map((b: any) => (
                  <li key={b.userId}>
                    <Link to={`/builders/${b.userId}`} className="sr-card sr-card--builder">
                      <div className="sr-builder-avatar">
                        {(b.user?.displayName ?? "?")[0].toUpperCase()}
                      </div>
                      <div className="sr-builder-info">
                        <span className="sr-card-title">{b.user?.displayName ?? "Builder"}</span>
                        {b.bio && <p className="sr-card-desc">{b.bio}</p>}
                        {b.skills?.length > 0 && (
                          <div className="sr-builder-skills">
                            {b.skills.slice(0, 4).map((s: string) => (
                              <span key={s} className="sr-skill-tag">{s.toLowerCase()}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

      </div>
      <Footer />
    </>
  );
}
