import "../styles/detail-page.css";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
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

function RequestStatusBadge({ status }: { status: string }) {
  const cls = `join-request-status join-request-status--${status.toLowerCase()}`;
  return <span className={cls}>{status.charAt(0) + status.slice(1).toLowerCase()}</span>;
}

export function MyJoinRequestsPage() {
  const [filter, setFilter] = useState<StatusFilter>("ALL");

  const { data, loading } = useQuery(GET_MY_JOIN_REQUESTS, {
    variables: { status: filter === "ALL" ? undefined : filter },
    fetchPolicy: "cache-and-network",
  });

  const requests = (data as QueryData | undefined)?.myJoinRequests ?? [];

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="detail-layout">
          <h2 style={{ marginBottom: "1.5rem", fontFamily: "var(--font-display)", fontWeight: 800 }}>
            My Join Requests
          </h2>

          {/* Filter tabs */}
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
              description={filter === "ALL" ? "You haven't applied to join any projects yet." : `No ${filter.toLowerCase()} requests.`}
            />
          ) : (
            <div className="requests-list">
              {requests.map((req) => (
                <div key={req.id} className="request-card">
                  <div className="request-card-header">
                    <div>
                      {req.project ? (
                        <Link to={`/projects/${req.project.id}`} className="request-project-title">
                          {req.project.title}
                        </Link>
                      ) : (
                        <span className="request-project-title">(Project removed)</span>
                      )}
                      {req.project?.problem && (
                        <div className="request-problem-title">
                          <Link to={`/problems/${req.project.problem.id}`} style={{ color: "var(--light-text-muted)", fontSize: "var(--fs-xs)" }}>
                            ↳ {req.project.problem.title}
                          </Link>
                        </div>
                      )}
                    </div>
                    <RequestStatusBadge status={req.status} />
                  </div>

                  <p className="request-message">{req.message}</p>

                  <div className="request-dates">
                    <span>Applied {new Date(req.createdAt).toLocaleDateString()}</span>
                    {req.resolvedAt && (
                      <span> · Resolved {new Date(req.resolvedAt).toLocaleDateString()}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
