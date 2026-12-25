import "../styles/detail-page.css";
import "./ProjectAnalyticsPage.css";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { CombinedGraphQLErrors } from "@apollo/client/errors";
import { Avatar } from "../components/Avatar";
import { Button } from "../components/Button";
import { DailyBars } from "../components/DailyBars";
import { EmptyState } from "../components/EmptyState";
import { Footer } from "../components/Footer";
import { ListSkeleton } from "../components/ListSkeleton";
import { Navbar } from "../components/Navbar";
import { PayIntentTable, type PayIntent } from "../components/PayIntentTable";
import { ScoreParts } from "../components/ProjectDemandRow";
import { ScoreRows, type ScoreBreakdown } from "../components/ScoreRows";
import { getScoreTier } from "../components/ValidationScoreBadge";
import { SOURCE_LABELS, WaitlistTable, type WaitlistEntry } from "../components/WaitlistTable";
import { useToast } from "../context/ToastContext";
import { GET_PROJECT_ANALYTICS } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { downloadFile, toCsv } from "../lib/csv";

type TimePoint = { date: string; waitlistCount: number; payIntentCount: number; followerCount: number; voteCount: number };

type AnalyticsData = {
  projectAnalytics: {
    project: {
      id: string;
      title: string;
      waitlistCount: number;
      payIntentCount: number;
      followerCount: number;
      waitlistEntries: WaitlistEntry[];
      payIntents: PayIntent[];
    };
    current: ScoreBreakdown;
    timeline: TimePoint[];
  };
};

const VIEWS = ["overview", "waitlist", "pay"] as const;

export function ProjectAnalyticsPage() {
  const { id } = useParams<{ id: string }>();
  const { showToast } = useToast();
  const [params, setParams] = useSearchParams();
  const view = VIEWS.find((v) => v === params.get("view")) ?? "overview";
  const { data, loading, error } = useQuery<AnalyticsData>(GET_PROJECT_ANALYTICS, { variables: { projectId: id, days: 30 } });

  const analytics = data?.projectAnalytics;
  usePageTitle(analytics ? `Analytics for ${analytics.project.title}` : "Analytics");

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="page-shell"><ListSkeleton rows={4} /></div>
      </>
    );
  }

  if (error || !analytics) {
    const forbidden = CombinedGraphQLErrors.is(error) && error.errors.some((e) => e.extensions?.code === "FORBIDDEN");
    return (
      <>
        <Navbar />
        <div className="page-shell">
          <EmptyState
            page
            title={forbidden ? "Only the builder can see this" : "Analytics did not load"}
            description={forbidden ? "Sign in with the account that started the project." : "Check your connection and reload the page."}
            action={<Button variant="outlined" to={`/projects/${id}`}>Back to project</Button>}
          />
        </div>
        <Footer />
      </>
    );
  }

  const { project, current, timeline } = analytics;
  const { waitlistEntries, payIntents } = project;
  const tabs = { overview: "Overview", waitlist: "Waitlist", pay: "Would pay" };
  const counts = { overview: null, waitlist: project.waitlistCount, pay: project.payIntentCount };
  const series = (key: Exclude<keyof TimePoint, "date">) => timeline.map((p) => ({ date: p.date, count: p[key] }));

  function show(next: string) {
    setParams(next === "overview" ? {} : { view: next }, { replace: true });
  }

  function download() {
    const rows = waitlistEntries.map((e) => [e.email, SOURCE_LABELS[e.source] ?? SOURCE_LABELS.OTHER, e.createdAt]);
    const slug = project.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    downloadFile(`${slug || "project"}-waitlist.csv`, toCsv([["Email", "Signed up from", "Date"], ...rows]), "text/csv");
    showToast("CSV downloaded.", "success");
  }

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <Link to={`/projects/${project.id}`} className="detail-back">Back to project</Link>
        <header className="analytics-head">
          <Avatar name={project.title} size="xl" square />
          <div>
            <h1 className="detail-title">{project.title}</h1>
            <p className="page-lede">Who is waiting for it, and who would pay.</p>
          </div>
        </header>

        <div className="list-bar">
          <div className="tabs" role="group" aria-label="What to show">
            {VIEWS.map((v) => (
              <button key={v} type="button" className="tab" aria-pressed={view === v} onClick={() => show(v)}>
                {tabs[v]}{counts[v] !== null && <span className="tab-count">{counts[v]}</span>}
              </button>
            ))}
          </div>
          {view === "waitlist" && waitlistEntries.length > 0 && (
            <>
              {project.waitlistCount > waitlistEntries.length && <span className="list-count">Newest {waitlistEntries.length} shown</span>}
              <Button size="sm" variant="outlined" className="analytics-download" onClick={download}>Download CSV</Button>
            </>
          )}
        </div>

        {view === "overview" && (
          <div className="analytics-overview">
            <section className="analytics-score" aria-label="Validation score">
              <p className="detail-number"><strong>{current.total}</strong> {getScoreTier(current.total).label}</p>
              <ScoreParts breakdown={current} />
              <ScoreRows breakdown={current} />
            </section>
            <div className="analytics-days">
              <DailyBars title="On the waitlist" unit="signup" total={project.waitlistCount} days={series("waitlistCount")} />
              <DailyBars title="Would pay" unit="answer" total={project.payIntentCount} days={series("payIntentCount")} />
              <DailyBars title="Followers" unit="follower" total={project.followerCount} days={series("followerCount")} />
              <DailyBars title="Votes on the idea" unit="vote" total={current.inputs.voteCount} days={series("voteCount")} />
            </div>
          </div>
        )}

        {view === "waitlist" && (waitlistEntries.length > 0
          ? <WaitlistTable entries={waitlistEntries} />
          : <EmptyState title="Nobody is waiting yet" description="Share the project page to get the first signups." action={<Button to={`/projects/${project.id}`}>Open the project page</Button>} />)}

        {view === "pay" && (payIntents.length > 0
          ? <PayIntentTable intents={payIntents} />
          : <EmptyState title="Nobody said they would pay yet" description="People can say so on the project page, with a price and a note." action={<Button to={`/projects/${project.id}`}>Open the project page</Button>} />)}
      </div>
      <Footer />
    </>
  );
}
