import "./MyFollowingPage.css";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/Button";
import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { EmptyState } from "../components/EmptyState";
import { ProjectCard } from "../components/ProjectCard";
import { FollowProjectButton } from "../components/FollowProjectButton";
import { GET_FOLLOWED_PROJECTS } from "../graphql/queries";

type FollowedProject = {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  followerCount: number;
  updateCount: number;
  lastUpdateAt: string | null;
  collaboratorIds: string[];
  problem?: { id: string; title: string } | null;
  idea?: { id: string; title: string } | null;
  builder: { id: string; displayName: string };
};

type Data = { followedProjects: FollowedProject[] };

const STATUS_ORDER: Record<string, number> = { ACTIVE: 0, PAUSED: 1, COMPLETED: 2, ABANDONED: 3 };

export function MyFollowingPage() {
  const { data, loading } = useQuery(GET_FOLLOWED_PROJECTS, { fetchPolicy: "cache-and-network" });
  const fetched = (data as Data | undefined)?.followedProjects;

  const [projects, setProjects] = useState<FollowedProject[]>([]);

  useEffect(() => {
    if (fetched) setProjects([...fetched].sort((a, b) => (STATUS_ORDER[a.status] ?? 9) - (STATUS_ORDER[b.status] ?? 9)));
  }, [fetched]);

  function handleUnfollowed(id: string) {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  }

  const activeCount    = projects.filter((p) => p.status === "ACTIVE").length;
  const totalUpdates   = projects.reduce((s, p) => s + p.updateCount, 0);

  return (
    <>
      <Navbar />
      <div className="page-shell">

        {/* Hero */}
        <div className="following-hero">
          <span className="section-pill">My account</span>
          <h1 className="following-hero-title">Following</h1>
          <p className="following-hero-sub">
            {projects.length > 0
              ? <>{projects.length} project{projects.length !== 1 ? "s" : ""} · {activeCount} active</>
              : "Projects you follow will appear here"}
          </p>
        </div>

        <div className="following-layout">

          {/* Main */}
          <main className="following-main">
            {loading && projects.length === 0 ? (
              <div className="spinner" />
            ) : projects.length === 0 ? (
              <EmptyState
                icon="🔖"
                title="Not following anything yet"
                description="Follow projects to track their progress here."
                action={<Button to="/discover">Browse projects</Button>}
              />
            ) : (
              <div className="following-list">
                {projects.map((p) => (
                  <div key={p.id} className="following-row">
                    <div className="following-row-card">
                      <ProjectCard project={p} showBuilder />
                    </div>
                    <div className="following-row-action">
                      <FollowProjectButton
                        projectId={p.id}
                        isFollowing
                        followerCount={p.followerCount}
                        isLoggedIn
                        isBuilder={false}
                        onUnfollowed={() => handleUnfollowed(p.id)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </main>

          {/* Sidebar */}
          <aside className="following-sidebar">
            {projects.length > 0 && (
              <div className="following-sidebar-card">
                <p className="following-sidebar-title">Overview</p>
                <dl className="following-stats">
                  <div className="following-stat-row">
                    <dt>Following</dt>
                    <dd>{projects.length}</dd>
                  </div>
                  <div className="following-stat-row">
                    <dt>Active projects</dt>
                    <dd className="following-stat-active">{activeCount}</dd>
                  </div>
                  <div className="following-stat-row">
                    <dt>Total updates</dt>
                    <dd>{totalUpdates}</dd>
                  </div>
                </dl>

                <Link to="/feed/activity" className="following-activity-link">
                  View activity feed →
                </Link>
              </div>
            )}

            <div className="following-sidebar-card following-sidebar-card--tip">
              <p className="following-sidebar-title">How following works</p>
              <ul className="following-tips-list">
                <li>Updates from followed projects appear in your Activity Feed.</li>
                <li>Projects are sorted by status — active first.</li>
                <li>Unfollow anytime using the button next to each project.</li>
              </ul>
            </div>

            <Link to="/discover" className="following-discover-cta">
              Discover more projects →
            </Link>
          </aside>
        </div>
      </div>
      <Footer />
    </>
  );
}
