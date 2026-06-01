import "./TagPage.css";
import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { ProblemCard } from "../components/ProblemCard";
import { Pagination } from "../components/Pagination";
import { EmptyState } from "../components/EmptyState";
import { GET_PROBLEMS, GET_PROBLEMS_COUNT } from "../graphql/queries";

const PAGE_SIZE = 12;

export function TagPage() {
  const { tag } = useParams<{ tag: string }>();
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const decodedTag = tag ? decodeURIComponent(tag) : "";

  const { data, loading, error } = useQuery(GET_PROBLEMS, {
    variables: { sort: "LATEST", limit: PAGE_SIZE, offset: (page - 1) * PAGE_SIZE, tag: decodedTag },
    skip: !decodedTag,
  });

  const { data: countData } = useQuery(GET_PROBLEMS_COUNT, {
    variables: { sort: "LATEST", tag: decodedTag },
    skip: !decodedTag,
  });

  const problems = (data as { problems: Parameters<typeof ProblemCard>[0]["problem"][] })?.problems;
  const total: number = (countData as { problemsCount: number })?.problemsCount ?? 0;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  if (!decodedTag) return null;

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="tag-page-header">
          <div className="tag-page-badge">#{decodedTag}</div>
          <h1 className="tag-page-title">Problems tagged <span className="tag-page-title-accent">#{decodedTag}</span></h1>
          {total > 0 && (
            <p className="tag-page-count">{total} problem{total !== 1 ? "s" : ""}</p>
          )}
        </div>

        {error && <p className="error-msg">{error.message}</p>}

        {!loading && problems?.length === 0 ? (
          <EmptyState
            icon="🏷"
            title={`No problems tagged #${decodedTag}`}
            description="Be the first to post a problem with this tag."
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
                : problems?.map((p) => <ProblemCard key={p.id} problem={p} />)}
            </div>
            <Pagination page={page} totalPages={totalPages} onPageChange={(p) => { setPage(p); window.scrollTo({ top: 0, behavior: "smooth" }); }} />
          </>
        )}
      </div>
      <Footer />
    </>
  );
}
