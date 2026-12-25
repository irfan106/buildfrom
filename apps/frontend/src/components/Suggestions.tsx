import { useQuery } from "@apollo/client/react";
import { useAuth } from "../context/AuthContext";
import { GET_PROBLEMS, GET_TOP_VALIDATED_PROJECTS } from "../graphql/queries";
import { ProblemDemandRow, ProblemDemandSkeleton, type ProblemSummary } from "./ProblemDemandRow";
import { ProjectDemandRow, ProjectDemandSkeleton, type TopProject } from "./ProjectDemandRow";

const SHOWN = 3;

/** Goes under an empty state: the projects people want most, without the person's own. */
export function ProjectSuggestions() {
  const { currentUser } = useAuth();
  const { data, loading } = useQuery<{ topValidatedProjects: TopProject[] }>(GET_TOP_VALIDATED_PROJECTS, { variables: { limit: 50 } });
  const projects = (data?.topValidatedProjects ?? [])
    .filter((p) => p.status === "ACTIVE" && p.builder?.id !== currentUser?.uid)
    .slice(0, SHOWN);
  if (projects.length === 0 && !loading) return null;
  return (
    <section className="page-section">
      <h2 className="page-section-title">Most wanted right now</h2>
      {data
        ? <div className="problem-list">{projects.map((p) => <ProjectDemandRow key={p.id} project={p} />)}</div>
        : <ProjectDemandSkeleton rows={SHOWN} />}
    </section>
  );
}

/** Goes under an empty state: the problems with the most votes. */
export function ProblemSuggestions() {
  const { data, loading } = useQuery<{ problems: ProblemSummary[] }>(GET_PROBLEMS, { variables: { sort: "MOST_VALIDATED", limit: SHOWN } });
  const problems = data?.problems ?? [];
  if (problems.length === 0 && !loading) return null;
  return (
    <section className="page-section">
      <h2 className="page-section-title">Most voted problems</h2>
      {data
        ? <div className="problem-list">{problems.map((p) => <ProblemDemandRow key={p.id} problem={p} most={problems[0].validationCount} />)}</div>
        : <ProblemDemandSkeleton rows={SHOWN} />}
    </section>
  );
}
