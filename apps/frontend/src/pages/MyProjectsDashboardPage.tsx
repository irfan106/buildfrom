import "../styles/detail-page.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { ProjectCard } from "../components/ProjectCard";
import { EmptyState } from "../components/EmptyState";
import { GET_MY_PROJECTS, GET_MY_COLLABORATIONS } from "../graphql/queries";

type Project = {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
  collaboratorIds: string[];
  validationScore?: number;
  waitlistCount?: number;
  problem?: { id: string; title: string } | null;
  idea?: { id: string; title: string } | null;
  builder?: { id: string; displayName: string } | null;
};

type Tab = "builder" | "collaborator";

export function MyProjectsDashboardPage() {
  const [tab, setTab] = useState<Tab>("builder");
  const navigate = useNavigate();

  const { data: builtData, loading: builtLoading } = useQuery(GET_MY_PROJECTS, {
    fetchPolicy: "cache-and-network",
  });
  const { data: collabData, loading: collabLoading } = useQuery(GET_MY_COLLABORATIONS, {
    fetchPolicy: "cache-and-network",
  });

  const builtProjects: Project[] = (builtData as { myProjects: Project[] } | undefined)?.myProjects ?? [];
  const collabProjects: Project[] = (collabData as { myCollaborations: Project[] } | undefined)?.myCollaborations ?? [];

  const loading = tab === "builder" ? builtLoading : collabLoading;
  const projects = tab === "builder" ? builtProjects : collabProjects;

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="detail-layout">
          <h2 className="builder-page-title">My Projects</h2>

          <div className="requests-filter" role="tablist" aria-label="Project type">
            <button
              role="tab"
              aria-selected={tab === "builder"}
              className={`requests-filter-btn${tab === "builder" ? " requests-filter-btn--active" : ""}`}
              onClick={() => setTab("builder")}
            >
              Built by me ({builtProjects.length})
            </button>
            <button
              role="tab"
              aria-selected={tab === "collaborator"}
              className={`requests-filter-btn${tab === "collaborator" ? " requests-filter-btn--active" : ""}`}
              onClick={() => setTab("collaborator")}
            >
              Collaborating ({collabProjects.length})
            </button>
          </div>

          {loading && projects.length === 0 ? (
            <div className="spinner" style={{ marginTop: "2rem" }} />
          ) : projects.length === 0 ? (
            <EmptyState
              icon={tab === "builder" ? "🚀" : "🤝"}
              title={tab === "builder" ? "No projects yet" : "Not collaborating yet"}
              description={
                tab === "builder"
                  ? "Claim an idea from the feed to start your first project."
                  : "Join a project by sending a join request on any project page."
              }
              action={tab === "builder" ? { label: "Browse feed", onClick: () => navigate("/feed") } : undefined}
            />
          ) : (
            <div className="project-list">
              {projects.map((p) => (
                <ProjectCard
                  key={p.id}
                  project={p}
                  showBuilder={tab === "collaborator"}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
