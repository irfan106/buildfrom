import { useSearchParams } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { ProjectDemandRow, ProjectDemandSkeleton, type TopProject } from "../components/ProjectDemandRow";
import { STATUS_LABELS } from "../components/ProjectStatusBadge";
import { Select } from "../components/Select";
import { GET_TOP_VALIDATED_PROJECTS } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { plural } from "../lib/format";

const lastActive = (p: TopProject) => p.lastUpdateAt ?? p.createdAt;

const SORTS: { value: string; label: string; compare: (a: TopProject, b: TopProject) => number }[] = [
  { value: "wanted", label: "Most wanted", compare: (a, b) => b.validationScore - a.validationScore },
  { value: "newest", label: "Newest", compare: (a, b) => b.createdAt.localeCompare(a.createdAt) },
  { value: "updated", label: "Updated", compare: (a, b) => lastActive(b).localeCompare(lastActive(a)) },
];

export function DiscoverPage() {
  usePageTitle("Projects");
  const [params, setParams] = useSearchParams();
  const sort = SORTS.find((s) => s.value === params.get("sort")) ?? SORTS[0];
  const { data, loading, error, refetch } = useQuery<{ topValidatedProjects: TopProject[] }>(GET_TOP_VALIDATED_PROJECTS, {
    variables: { limit: 50 },
  });
  const all = data?.topValidatedProjects ?? [];
  const status = params.get("status") ?? "";
  const statusOptions = [
    { value: "", label: "Any status" },
    ...Object.entries(STATUS_LABELS)
      .map(([value, label]) => ({ value, label, count: all.filter((p) => p.status === value).length }))
      .filter((o) => o.count > 0 || o.value === status),
  ];
  // Abandoned projects go last, whatever the order.
  const projects = all
    .filter((p) => !status || p.status === status)
    .sort((a, b) => Number(a.status === "ABANDONED") - Number(b.status === "ABANDONED") || sort.compare(a, b));

  function update(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <header className="page-head">
          <h1 className="page-title page-title--large">Projects</h1>
          <p className="page-lede">
            Scores run to 100: 50 for the waitlist, 30 for votes on the idea, 20 for followers, comments and people who would pay.
          </p>
        </header>

        {loading && !data ? (
          <ProjectDemandSkeleton />
        ) : error && !data ? (
          <EmptyState title="Projects did not load" description="Check your connection, then try again." action={{ label: "Try again", onClick: () => refetch() }} />
        ) : all.length === 0 ? (
          <EmptyState title="Nobody is building yet" description="Pick a problem and start the first project." action={<Button to="/feed">Browse problems</Button>} />
        ) : (
          <>
            <div className="list-bar">
              <div className="tabs" role="group" aria-label="Sort projects">
                {SORTS.map((s) => (
                  <button key={s.value} type="button" className="tab" aria-pressed={sort === s} onClick={() => update("sort", s.value)}>{s.label}</button>
                ))}
              </div>
              <span className="list-count" role="status">{plural(projects.length, "project")}</span>
              <Select ariaLabel="Status" value={status} options={statusOptions} onChange={(value) => update("status", value)} />
            </div>
            {projects.length === 0
              ? <EmptyState title="No projects with this status" description="Try another status." action={{ label: "Show all projects", onClick: () => update("status", "") }} />
              : <div className="problem-list">{projects.map((p) => <ProjectDemandRow key={p.id} project={p} />)}</div>}
          </>
        )}
      </div>
      <Footer />
    </>
  );
}
