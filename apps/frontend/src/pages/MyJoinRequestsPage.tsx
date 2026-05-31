import "./MyJoinRequestsPage.css";
import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { EmptyState } from "../components/EmptyState";
import { GET_MY_JOIN_REQUESTS } from "../graphql/queries";

type JoinRequest = {
  id: string;
  projectId: string;
  status: string;
  message: string;
  createdAt: string;
  resolvedAt?: string | null;
  project?: {
    id: string;
    title: string;
    status: string;
    problem?: { id: string; title: string } | null;
  } | null;
};

type QueryData = { myJoinRequests: JoinRequest[] };
type StatusFilter = "ALL" | "PENDING" | "ACCEPTED" | "REJECTED";

const STATUS_FILTERS: { label: string; value: StatusFilter }[] = [
  { label: "All", value: "ALL" },
  { label: "Pending", value: "PENDING" },
  { label: "Accepted", value: "ACCEPTED" },
  { label: "Rejected", value: "REJECTED" },
];

const STATUS_ACCENT: Record<string, string> = {
  PENDING:  "req-card--pending",
  ACCEPTED: "req-card--accepted",
  REJECTED: "req-card--rejected",
};

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

function RequestStatusBadge({ status }: { status: string }) {
  return (
    <span className={`join-request-status join-request-status--${status.toLowerCase()}`}>
      {status.charAt(0) + status.slice(1).toLowerCase()}
    </span>
  );
}

export function MyJoinRequestsPage() {
  const [filter, setFilter] = useState<StatusFilter>("ALL");

  const { data, loading } = useQuery(GET_MY_JOIN_REQUESTS, {
    variables: { status: filter === "ALL" ? undefined : filter },
    fetchPolicy: "cache-and-network",
  });

  const requests = (data as QueryData | undefined)?.myJoinRequests ?? [];

  const pendingCount  = requests.filter((r) => r.status === "PENDING").length;
  const acceptedCount = requests.filter((r) => r.status === "ACCEPTED").length;
  const rejectedCount = requests.filter((r) => r.status === "REJECTED").length;

  return (
    <>
      <Navbar />
      <div className="page-shell">

        {/* Hero */}
        <div className="req-hero">
          <span className="section-pill">My account</span>
          <h1 className="req-hero-title">Join Requests</h1>
          <p className="req-hero-sub">Track your applications to join builder teams</p>
        </div>

        <div className="req-layout">

          {/* Main */}
          <main className="req-main">
            {/* Filter pills */}
            <div className="requests-filter" role="tablist" aria-label="Filter by status">
              {STATUS_FILTERS.map(({ label, value }) => (
                <button
                  key={value}
                  role="tab"
                  aria-selected={filter === value}
                  className={`requests-filter-btn${filter === value ? " requests-filter-btn--active" : ""}`}
                  onClick={() => setFilter(value)}
                >
                  {label}
                </button>
              ))}
            </div>

            {loading && requests.length === 0 ? (
              <div className="spinner" style={{ marginTop: "2rem" }} />
            ) : requests.length === 0 ? (
              <EmptyState
                icon="📬"
                title="No requests"
                description={
                  filter === "ALL"
                    ? "You haven't applied to join any projects yet."
                    : `No ${filter.toLowerCase()} requests.`
                }
                action={
                  filter === "ALL" ? (
                    <Button to="/discover">Browse projects</Button>
                  ) : undefined
                }
              />
            ) : (
              <div className="requests-list">
                {requests.map((req) => (
                  <div key={req.id} className={`request-card ${STATUS_ACCENT[req.status] ?? ""}`}>
                    <div className="request-card-header">
                      <div className="request-card-project">
                        {req.project ? (
                          <Link to={`/projects/${req.project.id}`} className="request-project-title">
                            {req.project.title}
                          </Link>
                        ) : (
                          <span className="request-project-title">(Project removed)</span>
                        )}
                        {req.project?.problem && (
                          <Link
                            to={`/problems/${req.project.problem.id}`}
                            className="request-problem-link"
                          >
                            ↳ {req.project.problem.title}
                          </Link>
                        )}
                      </div>
                      <RequestStatusBadge status={req.status} />
                    </div>

                    <p className="request-message">{req.message}</p>

                    <div className="request-dates">
                      <span>Applied {formatDate(req.createdAt)}</span>
                      {req.resolvedAt && (
                        <span> · Resolved {formatDate(req.resolvedAt)}</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>

          {/* Sidebar */}
          <aside className="req-sidebar">
            <div className="req-sidebar-card">
              <p className="req-sidebar-title">Summary</p>
              <dl className="req-stats">
                <div className="req-stat-row">
                  <dt>Pending</dt>
                  <dd className="req-stat-val req-stat-val--pending">{pendingCount}</dd>
                </div>
                <div className="req-stat-row">
                  <dt>Accepted</dt>
                  <dd className="req-stat-val req-stat-val--accepted">{acceptedCount}</dd>
                </div>
                <div className="req-stat-row">
                  <dt>Rejected</dt>
                  <dd className="req-stat-val req-stat-val--rejected">{rejectedCount}</dd>
                </div>
              </dl>
            </div>

            <div className="req-sidebar-card req-sidebar-card--tip">
              <p className="req-sidebar-title">Tips</p>
              <ul className="req-tips-list">
                <li>Personalise your message — explain exactly what you bring to the project.</li>
                <li>Accepted? Go to the project page to coordinate with the builder.</li>
                <li>Rejected doesn't mean forever — builders may reconsider as their needs change.</li>
              </ul>
            </div>

            <Link to="/discover" className="req-sidebar-cta">
              Browse more projects →
            </Link>
          </aside>
        </div>
      </div>
      <Footer />
    </>
  );
}
