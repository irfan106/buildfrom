import "../styles/detail-page.css";
import "./ProjectUpdateDetailPage.css";
import { useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { EmptyState } from "../components/EmptyState";
import { ProjectStatusBadge } from "../components/ProjectStatusBadge";
import { ProjectUpdateCard } from "../components/ProjectUpdateCard";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { GET_PROJECT_UPDATE } from "../graphql/queries";
import type { ProjectUpdate } from "../components/ProjectUpdateCard";

type UpdateData = {
  projectUpdate: (ProjectUpdate & {
    project?: { id: string; title: string; status: string } | null;
  }) | null;
};

export function ProjectUpdateDetailPage() {
  const { id: projectId, updateId } = useParams<{ id: string; updateId: string }>();
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const { data, loading } = useQuery(GET_PROJECT_UPDATE, { variables: { id: updateId } });
  const [update, setUpdate] = useState<ProjectUpdate | null>(null);
  const [copied, setCopied] = useState(false);

  const raw = (data as UpdateData | undefined)?.projectUpdate;
  const current = update ?? (raw as ProjectUpdate | null | undefined) ?? null;
  const project = (raw as UpdateData["projectUpdate"])?.project;

  function handleCopy() {
    navigator.clipboard.writeText(window.location.href).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }).catch(() => {
      showToast("Could not copy link", "error");
    });
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="page-shell"><div className="spinner" /></div>
      </>
    );
  }

  if (!current) {
    return (
      <>
        <Navbar />
        <div className="page-shell">
          <EmptyState
            icon="🔍"
            title="Update not found"
            description="This update may have been deleted or the link is incorrect."
            action={<Button variant="outlined" to={`/projects/${projectId}`}>Back to project</Button>}
          />
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="detail-layout">

          <Link to={`/projects/${projectId}`} className="detail-back">
            ← Back to project
          </Link>

          {project && (
            <div className="update-detail-project-header">
              <ProjectStatusBadge status={project.status} />
              <Link to={`/projects/${project.id}`} className="update-detail-project-title">
                {project.title}
              </Link>
            </div>
          )}

          <div className="update-detail-card-wrap">
            <ProjectUpdateCard
              update={current}
              isAuthor={currentUser?.uid === current.authorId}
              onDeleted={() => navigate(`/projects/${projectId}`)}
              onUpdated={(u) => setUpdate(u)}
            />
          </div>

          <div className="update-detail-actions">
            <Button
              variant="outlined"
              size="sm"
              success={copied}
              onClick={handleCopy}
              aria-label="Copy permalink"
            >
              {copied ? "✓ Copied!" : "🔗 Copy link"}
            </Button>
          </div>

        </div>
      </div>
    </>
  );
}
