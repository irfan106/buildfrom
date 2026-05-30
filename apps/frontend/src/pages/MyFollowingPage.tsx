import "./ActivityFeedPage.css";
import "./MyFollowingPage.css";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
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

export function MyFollowingPage() {
  const { data, loading } = useQuery(GET_FOLLOWED_PROJECTS, { fetchPolicy: "cache-and-network" });
  const fetched = (data as Data | undefined)?.followedProjects;

  const [projects, setProjects] = useState<FollowedProject[]>([]);

  useEffect(() => {
    if (fetched) setProjects(fetched);
  }, [fetched]);

  function handleUnfollowed(id: string) {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  }

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="feed-layout">
          <div className="feed-page-header">
            <h1 className="feed-page-title">Following</h1>
            <p className="feed-page-subtitle">{projects.length} project{projects.length !== 1 ? "s" : ""} followed</p>
          </div>

          {loading && projects.length === 0 ? (
            <div className="spinner" />
          ) : projects.length === 0 ? (
            <EmptyState
              icon="🔖"
              title="Not following anything yet"
              description="Follow projects to track their progress here."
              action={<Link to="/feed" className="btn-primary">Browse problems</Link>}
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
        </div>
      </div>
    </>
  );
}
