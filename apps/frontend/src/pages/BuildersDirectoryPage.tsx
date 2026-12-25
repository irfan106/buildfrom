import { useSearchParams } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { BuilderCard, BuilderCardSkeleton, type ListedBuilder } from "../components/BuilderCard";
import { Button } from "../components/Button";
import { EmptyState } from "../components/EmptyState";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { SKILL_LABELS } from "../components/SkillBadge";
import { GET_BUILDERS } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { plural } from "../lib/format";

const TIMES = [
  { value: "", label: "Any time" },
  { value: "FULL_TIME", label: "Full time" },
  { value: "PART_TIME", label: "Part time" },
  { value: "WEEKENDS", label: "Weekends" },
];

export function BuildersDirectoryPage() {
  usePageTitle("Builders");
  const [params, setParams] = useSearchParams();
  const skill = params.get("skill") ?? "";
  const time = params.get("time") ?? "";

  // Filtering happens here, so the counts next to each skill are always right for the chosen time.
  const { data, loading, error, refetch } = useQuery<{ builders: ListedBuilder[] }>(GET_BUILDERS, {
    variables: { limit: 100 },
    fetchPolicy: "cache-and-network",
  });
  const all = data?.builders ?? [];
  const free = all.filter((b) => !time || b.availability === time);
  const skills = Object.entries(SKILL_LABELS)
    .map(([value, label]) => ({ value, label, count: free.filter((b) => b.skills.includes(value)).length }))
    .filter((s) => s.value === skill || all.some((b) => b.skills.includes(s.value)));
  const builders = free
    .filter((b) => !skill || b.skills.includes(skill))
    .sort((a, b) => Number(a.availability === "NOT_AVAILABLE") - Number(b.availability === "NOT_AVAILABLE"));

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
        <header className="page-head row-split">
          <div>
            <h1 className="page-title page-title--large">Builders</h1>
            <p className="page-lede">People who want to build something with you.</p>
          </div>
          <Button variant="outlined" to="/me/builder">Add your profile</Button>
        </header>

        {loading && !data ? (
          <div className="builder-cards" role="status" aria-label="Loading builders">
            {Array.from({ length: 4 }, (_, i) => <BuilderCardSkeleton key={i} />)}
          </div>
        ) : error && !data ? (
          <EmptyState title="Builders did not load" description="Check your connection, then try again." action={{ label: "Try again", onClick: () => { refetch(); } }} />
        ) : all.length === 0 ? (
          <EmptyState title="No builders yet" description="Be the first to say what you can build." action={<Button to="/me/builder">Add your profile</Button>} />
        ) : (
          <>
            <div className="filter-pills" role="group" aria-label="Skill">
              <button type="button" aria-pressed={!skill} onClick={() => update("skill", "")}>All skills</button>
              {skills.map((s) => (
                <button key={s.value} type="button" aria-pressed={skill === s.value} onClick={() => update("skill", skill === s.value ? "" : s.value)}>
                  {s.label} <span className="filter-pill-count">{s.count}</span>
                </button>
              ))}
            </div>
            <div className="list-bar">
              <div className="tabs" role="group" aria-label="Availability">
                {TIMES.map((t) => (
                  <button key={t.value} type="button" className="tab" aria-pressed={time === t.value} onClick={() => update("time", t.value)}>{t.label}</button>
                ))}
              </div>
              <span className="list-count" role="status">{plural(builders.length, "builder")}</span>
            </div>
            {builders.length === 0
              ? <EmptyState title="No builders match" description="Pick another skill or time." action={{ label: "Clear filters", onClick: () => setParams({}, { replace: true }) }} />
              : <div className="builder-cards">{builders.map((b) => <BuilderCard key={b.userId} builder={b} />)}</div>}
          </>
        )}
      </div>
      <Footer />
    </>
  );
}
