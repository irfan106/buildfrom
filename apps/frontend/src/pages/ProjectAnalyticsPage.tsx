import "../styles/detail-page.css";
import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { EmptyState } from "../components/EmptyState";
import { AnalyticsKpiCard } from "../components/AnalyticsKpiCard";
import { AnalyticsTimelineChart } from "../components/AnalyticsTimelineChart";
import type { TimePoint } from "../components/AnalyticsTimelineChart";
import { WaitlistTable } from "../components/WaitlistTable";
import { PayIntentTable } from "../components/PayIntentTable";
import { GET_PROJECT_ANALYTICS } from "../graphql/queries";

type WaitlistEntry = {
  id: string;
  email: string;
  source: string;
  createdAt: string;
};

type PayIntent = {
  id: string;
  priceWillingness: string | null;
  note: string | null;
  createdAt: string;
  user: { id: string; displayName: string };
};

type AnalyticsProject = {
  id: string;
  title: string;
  isBuilder: boolean;
  validationScore: number;
  waitlistCount: number;
  payIntentCount: number;
  followerCount: number;
  waitlistEntries: WaitlistEntry[];
  payIntents: PayIntent[];
};

type Current = {
  total: number;
  voteScore: number;
  waitlistScore: number;
  engagementScore: number;
};

type AnalyticsData = {
  projectAnalytics: {
    project: AnalyticsProject;
    current: Current;
    timeline: TimePoint[];
  };
};

type Tab = "overview" | "waitlist" | "payintents";

function scoreTierLabel(score: number): string {
  if (score <= 30) return "Early signal";
  if (score <= 60) return "Validating";
  if (score <= 85) return "Strong demand";
  return "Highly validated";
}

function timelineSum(timeline: TimePoint[], metric: keyof Omit<TimePoint, "date">): number {
  return timeline.reduce((sum, p) => sum + p[metric], 0);
}

export function ProjectAnalyticsPage() {
  const { id } = useParams<{ id: string }>();
  const [tab, setTab] = useState<Tab>("overview");

  const { data, loading, error } = useQuery(GET_PROJECT_ANALYTICS, {
    variables: { projectId: id, days: 30 },
  });

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="page-shell">
          <div className="analytics-layout">
            <div className="skeleton" style={{ height: "0.875rem", width: "120px", marginBottom: "1.75rem" }} />
            <div className="skeleton" style={{ height: "1.6rem", width: "200px", marginBottom: "0.4rem" }} />
            <div className="skeleton" style={{ height: "0.875rem", width: "280px", marginBottom: "1.75rem" }} />
            <div className="analytics-tabs analytics-tabs--skeleton">
              {["Overview", "Waitlist", "Pay Intents"].map((t) => (
                <span key={t} className="analytics-tab" style={{ pointerEvents: "none", opacity: 0.35 }}>{t}</span>
              ))}
            </div>
            <div className="kpi-grid">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="kpi-card">
                  <div className="skeleton" style={{ height: "0.625rem", width: "55%", marginBottom: "0.5rem" }} />
                  <div className="skeleton" style={{ height: "1.75rem", width: "40%" }} />
                </div>
              ))}
            </div>
            <div className="analytics-chart-card">
              <div className="skeleton" style={{ height: "200px", borderRadius: "4px" }} />
            </div>
          </div>
        </div>
      </>
    );
  }

  const analytics = (data as AnalyticsData | undefined)?.projectAnalytics;

  if (error || !analytics) {
    const forbidden = error?.message?.includes("FORBIDDEN");
    return (
      <>
        <Navbar />
        <div className="page-shell">
          <EmptyState
            icon={forbidden ? "🔒" : "⚠️"}
            title={forbidden ? "Builder access only" : "Error loading analytics"}
            description={
              forbidden
                ? "Only the project builder can view analytics."
                : (error?.message ?? "Failed to load analytics data.")
            }
          />
        </div>
      </>
    );
  }

  const { project, current, timeline } = analytics;

  const waitlistNew = timelineSum(timeline, "waitlistCount");
  const payIntentNew = timelineSum(timeline, "payIntentCount");
  const followerNew = timelineSum(timeline, "followerCount");

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="analytics-layout">
          <Link to={`/projects/${project.id}`} className="detail-back">
            ← Back to project
          </Link>

          <div className="analytics-header">
            <h2 className="analytics-page-title">Analytics</h2>
            <p className="analytics-project-name">{project.title}</p>
          </div>

          <div className="analytics-tabs" role="tablist">
            {(["overview", "waitlist", "payintents"] as Tab[]).map((t) => {
              const labels: Record<Tab, string> = {
                overview: "Overview",
                waitlist: `Waitlist (${project.waitlistEntries.length})`,
                payintents: `Pay Intents (${project.payIntents.length})`,
              };
              return (
                <button
                  key={t}
                  type="button"
                  role="tab"
                  aria-selected={tab === t}
                  className={`analytics-tab ${tab === t ? "analytics-tab--active" : ""}`}
                  onClick={() => setTab(t)}
                >
                  {labels[t]}
                </button>
              );
            })}
          </div>

          {tab === "overview" && (
            <>
              <div className="kpi-grid">
                <AnalyticsKpiCard
                  label="Validation Score"
                  value={current.total}
                  subtext={scoreTierLabel(current.total)}
                  subtextType="neutral"
                />
                <AnalyticsKpiCard
                  label="Waitlist Signups"
                  value={project.waitlistCount}
                  subtext={waitlistNew > 0 ? `+${waitlistNew} last 30 days` : undefined}
                  subtextType="up"
                />
                <AnalyticsKpiCard
                  label="Pay Intents"
                  value={project.payIntentCount}
                  subtext={payIntentNew > 0 ? `+${payIntentNew} last 30 days` : undefined}
                  subtextType="up"
                />
                <AnalyticsKpiCard
                  label="Followers"
                  value={project.followerCount}
                  subtext={followerNew > 0 ? `+${followerNew} last 30 days` : undefined}
                  subtextType="up"
                />
              </div>

              <AnalyticsTimelineChart timeline={timeline} />
            </>
          )}

          {tab === "waitlist" && (
            <WaitlistTable entries={project.waitlistEntries} />
          )}

          {tab === "payintents" && (
            <PayIntentTable intents={project.payIntents} />
          )}
        </div>
      </div>
    </>
  );
}
