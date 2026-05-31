import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { TopProjectsList } from "../components/TopProjectsList";
import type { TopProject } from "../components/TopProjectsList";
import { ValidationScoreBadge } from "../components/ValidationScoreBadge";
import { Footer } from "../components/Footer";
import { GET_TOP_VALIDATED_PROJECTS } from "../graphql/queries";

type TopData = { topValidatedProjects: TopProject[] };

const TIER_SCORES = [90, 70, 45, 15] as const;

function LeaderboardSkeleton() {
  return (
    <div className="leaderboard">
      {Array.from({ length: 8 }).map((_, i) => (
        <div key={i} className="leaderboard-row leaderboard-row--skeleton">
          <div className="skeleton skel-rank" />
          <div className="leaderboard-body">
            <div className="skeleton skel-line skel-line--w-60 skel-line--lg" />
            <div className="skeleton skel-line skel-line--w-75" />
          </div>
          <div className="leaderboard-stats">
            <div className="skeleton" style={{ height: "1.6rem", width: "120px", borderRadius: "999px" }} />
          </div>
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

        <div className="discover-header">
          <span className="section-pill">Leaderboard</span>
          <h1 className="discover-title">Most Validated Projects</h1>
          <p className="discover-subtitle">
            Ranked by validation score — idea votes, waitlist signups, and community engagement combined into a 0–100 signal.
          </p>
          <div className="discover-tiers-strip">
            <span className="discover-tiers-label">Score tiers:</span>
            {TIER_SCORES.map((s) => (
              <ValidationScoreBadge key={s} score={s} />
            ))}
          </div>
        </div>

        {loading ? <LeaderboardSkeleton /> : <TopProjectsList projects={projects} />}

        {!loading && projects.length > 0 && (
          <div className="discover-footer-cta">
            <p className="discover-footer-cta-text">
              See a problem worth solving?
            </p>
            <Button to="/feed">Browse problems →</Button>
          </div>
        )}

      </div>
      <Footer />
    </>
  );
}
