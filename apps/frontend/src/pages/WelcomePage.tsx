import "./WelcomePage.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@apollo/client/react";
import { Button } from "../components/Button";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { ProblemDemandRow, ProblemDemandSkeleton, type ProblemSummary } from "../components/ProblemDemandRow";
import { useToast } from "../context/ToastContext";
import { COMPLETE_ONBOARDING } from "../graphql/mutations";
import { GET_FEED_FACETS, GET_MY_TOPICS, GET_PROBLEMS } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { categoryLabel, hueClass } from "../lib/format";

const MAX_TOPICS = 8;
const SHOWN = 4;

type Me = { me: { id: string; displayName: string; onboarded?: boolean | null; interests: string[] } | null };
type Facets = { feedFacets: { tags: { name: string; count: number }[] } };

/** First stop after signing up, and where topics are changed later. */
export function WelcomePage() {
  usePageTitle("Your topics");
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [picked, setPicked] = useState<string[] | null>(null);
  const { data: meData } = useQuery<Me>(GET_MY_TOPICS);
  const { data: facetData, loading } = useQuery<Facets>(GET_FEED_FACETS);
  const { data: problemData } = useQuery<{ problems: ProblemSummary[] }>(GET_PROBLEMS, { variables: { sort: "MOST_VALIDATED", limit: 50 } });
  const [saveTopics, { loading: saving }] = useMutation(COMPLETE_ONBOARDING, { refetchQueries: [{ query: GET_MY_TOPICS }] });

  const topics = picked ?? meData?.me?.interests ?? [];
  const counts = new Map(facetData?.feedFacets.tags.map((t) => [t.name, t.count]));
  // Keep a saved topic visible even when no problem uses it any more.
  const options = [...new Set([...(meData?.me?.interests ?? []).filter((t) => !counts.has(t)), ...counts.keys()])];
  const returning = Boolean(meData?.me?.onboarded);
  const full = topics.length >= MAX_TOPICS;

  const problems = problemData?.problems ?? [];
  const matches = topics.length === 0 ? problems : problems.filter((p) => p.tags?.some((t) => topics.includes(t)));

  function toggle(tag: string) {
    setPicked((before) => {
      const now = before ?? meData?.me?.interests ?? [];
      return now.includes(tag) ? now.filter((t) => t !== tag) : [...now, tag].slice(0, MAX_TOPICS);
    });
  }

  async function finish(interests: string[]) {
    try {
      await saveTopics({ variables: { interests } });
      navigate("/feed", { replace: true });
    } catch {
      showToast("Your topics were not saved. Try again.", "error");
    }
  }

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <h1 className="page-title page-title--large">{returning ? "Your topics" : "What do you run into at work?"}</h1>
        <p className="page-lede">Pick up to {MAX_TOPICS} topics. They sit at the top of the problem list, one click away.</p>

        <div className="topics" role="group" aria-label="Topics" aria-busy={loading}>
          {loading && Array.from({ length: 8 }, (_, i) => <span key={i} className="skeleton" />)}
          {options.map((tag) => (
            <button key={tag} type="button" className={hueClass(tag)} aria-pressed={topics.includes(tag)} disabled={full && !topics.includes(tag)} onClick={() => toggle(tag)}>
              {categoryLabel(tag)} <span>{counts.get(tag) ?? 0}<span className="sr-only"> problems</span></span>
            </button>
          ))}
        </div>

        <div className="topics-end">
          <Button size="lg" onClick={() => finish(topics)} loading={saving} disabled={topics.length === 0 && !returning}>Save topics</Button>
          {returning
            ? <Button size="lg" variant="ghost" to="/feed">Cancel</Button>
            : <Button size="lg" variant="ghost" onClick={() => finish([])} disabled={saving}>Skip</Button>}
          <p role="status">{topics.length} of {MAX_TOPICS} picked{full && ". Take one out to add another."}</p>
        </div>

        <section className="page-section">
          <h2 className="page-section-title">{topics.length === 0 ? "Most voted problems" : <>Problems in your topics <span>{matches.length}</span></>}</h2>
          {problemData
            ? matches.length > 0
              ? <div className="problem-list">{matches.slice(0, SHOWN).map((p) => <ProblemDemandRow key={p.id} problem={p} most={problems[0].validationCount} />)}</div>
              : <p className="page-lede">Nobody has posted about these yet.</p>
            : <ProblemDemandSkeleton rows={SHOWN} />}
        </section>
      </div>
      <Footer />
    </>
  );
}
