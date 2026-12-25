import "../styles/detail-page.css";
import "./ProjectUpdateDetailPage.css";
import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { EmptyState } from "../components/EmptyState";
import { Footer } from "../components/Footer";
import { ListSkeleton } from "../components/ListSkeleton";
import { ProjectDemandRow, type TopProject } from "../components/ProjectDemandRow";
import { ShareButton } from "../components/ProblemActions";
import { usePageTitle } from "../hooks/usePageTitle";
import { ProjectUpdateCard } from "../components/ProjectUpdateCard";
import { useAuth } from "../context/AuthContext";
import { shortDate } from "../lib/format";
import { GET_PROJECT_UPDATE, GET_PROJECT_UPDATES } from "../graphql/queries";
import type { ProjectUpdate } from "../components/ProjectUpdateCard";

type UpdateData = {
  projectUpdate: (ProjectUpdate & {
    project?: TopProject | null;
  }) | null;
};

export function ProjectUpdateDetailPage() {
  const { id: projectId, updateId } = useParams<{ id: string; updateId: string }>();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const { data, loading } = useQuery(GET_PROJECT_UPDATE, { variables: { id: updateId } });
  const { data: listData } = useQuery<{ projectUpdates: ProjectUpdate[] }>(GET_PROJECT_UPDATES, { variables: { projectId, limit: 10, offset: 0 } });
  const updates = listData?.projectUpdates ?? [];
  const [update, setUpdate] = useState<ProjectUpdate | null>(null);

  const raw = (data as UpdateData | undefined)?.projectUpdate;
  // An edit only counts for the update it was made on: the list beside it leads to others.
  const current = (update?.id === updateId ? update : null) ?? (raw as ProjectUpdate | null | undefined) ?? null;
  const project = (raw as UpdateData["projectUpdate"])?.project;
  usePageTitle(current?.title ?? "Update");

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="page-shell"><ListSkeleton rows={2} /></div>
      </>
    );
  }

  if (!current) {
    return (
      <>
        <Navbar />
        <div className="page-shell">
          <EmptyState
            page
            title="No update here"
            description="It may have been deleted, or the link is wrong."
            action={<Button variant="outlined" to={`/projects/${projectId}`}>Back to project</Button>}
          />
        </div>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <Link to={`/projects/${projectId}`} className="detail-back">{project ? project.title : "Back to project"}</Link>
        <div className={`update-page${updates.length > 1 ? "" : " update-page--alone"}`}>
          <div className="panel">
            <ProjectUpdateCard
              key={current.id}
              page
              update={current}
              isAuthor={currentUser?.uid === current.authorId}
              onDeleted={() => navigate(`/projects/${projectId}`)}
              onUpdated={(u) => setUpdate(u)}
            />
            <div className="detail-actions">
              <ShareButton path={`/projects/${projectId}/updates/${current.id}`} title={current.title} />
            </div>
          </div>
          {updates.length > 1 && (
            <aside className="detail-aside">
              <section>
                <h2>All updates</h2>
                <ul className="side-links">
                  {updates.map((u) => (
                    <li key={u.id}>
                      <Link to={`/projects/${projectId}/updates/${u.id}`} aria-current={u.id === current.id ? "page" : undefined}>
                        <b>{u.title}</b>
                        <span>{shortDate(u.createdAt)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            </aside>
          )}
        </div>
        {project && (
          <section className="page-section">
            <h2 className="page-section-title">About the project</h2>
            <div className="problem-list"><ProjectDemandRow project={project} /></div>
          </section>
        )}
      </div>
      <Footer />
    </>
  );
}
