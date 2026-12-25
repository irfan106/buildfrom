import { useSearchParams } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { AccountNav } from "../components/AccountNav";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { ProblemDemandRow, ProblemDemandSkeleton, type ProblemSummary } from "../components/ProblemDemandRow";
import { ProblemSuggestions } from "../components/Suggestions";
import { GET_SAVED_PROBLEMS, GET_TOP_VOTES } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { useSavedProblems } from "../hooks/useSavedProblems";
import { plural } from "../lib/format";

export function SavedProblemsPage() {
  usePageTitle("Saved problems");
  const [params, setParams] = useSearchParams();
  const byVotes = params.get("sort") === "votes";
  const { isSaved } = useSavedProblems();
  const { data, loading, error, refetch } = useQuery<{ mySavedProblems: ProblemSummary[] }>(GET_SAVED_PROBLEMS, {
    fetchPolicy: "cache-and-network",
  });
  const { data: top } = useQuery<{ problems: { validationCount: number }[] }>(GET_TOP_VOTES);
  const problems = (data?.mySavedProblems ?? []).filter((p) => isSaved(p.id));
  const most = Math.max(1, top?.problems[0]?.validationCount ?? 0, ...problems.map((p) => p.validationCount));
  const shown = byVotes ? [...problems].sort((a, b) => b.validationCount - a.validationCount) : problems;

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <AccountNav />
        <header className="page-head">
          <h1 className="page-title page-title--large">Saved problems</h1>
          <p className="page-lede">Only you can see this list.</p>
        </header>
        {loading && !data ? (
          <ProblemDemandSkeleton rows={2} />
        ) : error && !data ? (
          <EmptyState title="Your saved problems did not load" description="Check your connection, then try again." action={{ label: "Try again", onClick: () => { refetch(); } }} />
        ) : problems.length === 0 ? (
          <>
            <EmptyState title="Nothing saved yet" description="Use Save on any problem to keep it here for later." action={<Button to="/feed">Browse problems</Button>} />
            <ProblemSuggestions />
          </>
        ) : (
          <>
            {problems.length > 1 && (
              <div className="list-bar">
                <div className="tabs" role="group" aria-label="Sort saved problems">
                  <button type="button" className="tab" aria-pressed={!byVotes} onClick={() => setParams({}, { replace: true })}>Last saved</button>
                  <button type="button" className="tab" aria-pressed={byVotes} onClick={() => setParams({ sort: "votes" }, { replace: true })}>Most votes</button>
                </div>
                <span className="list-count" role="status">{plural(problems.length, "problem")}</span>
              </div>
            )}
            <div className="problem-list">{shown.map((p) => <ProblemDemandRow key={p.id} problem={p} most={most} />)}</div>
          </>
        )}
      </div>
      <Footer />
    </>
  );
}
