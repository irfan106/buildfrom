import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { TopProjectsList } from "../components/TopProjectsList";
import type { TopProject } from "../components/TopProjectsList";
import { Footer } from "../components/Footer";
import { GET_TOP_VALIDATED_PROJECTS } from "../graphql/queries";

type TopData = { topValidatedProjects: TopProject[] };

function LeaderboardSkeleton() {
  return (
    <div className="leaderboard">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="leaderboard-row leaderboard-row--skeleton">
          <div className="skeleton" style={{ width: 28, height: 28, borderRadius: "50%", flexShrink: 0 }} />
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            <div className="skeleton" style={{ height: "0.875rem", width: "40%" }} />
            <div className="skeleton" style={{ height: "0.7rem", width: "22%" }} />
          </div>
          <div className="skeleton" style={{ height: "1.5rem", width: "90px", borderRadius: "999px", flexShrink: 0 }} />
        </div>
      ))}
    </div>
  );
}

export function DiscoverPage() {
  const { data, loading } = useQuery(GET_TOP_VALIDATED_PROJECTS, {
    variables: { limit: 20 },
  });

  const projects = (data as TopData | undefined)?.topValidatedProjects ?? [];

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="discover-layout">
          <div className="discover-header">
            <h1 className="discover-title">Most Validated Projects</h1>
            <p className="discover-subtitle">
              Ranked by validation score — combining idea votes, waitlist signups, and community engagement.
            </p>
          </div>

          {loading ? <LeaderboardSkeleton /> : <TopProjectsList projects={projects} />}
        </div>
      </div>
      <Footer />
    </>
  );
}
