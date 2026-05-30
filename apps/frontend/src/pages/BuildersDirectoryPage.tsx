import { useState } from "react";
import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { BuilderProfileCard } from "../components/BuilderProfileCard";
import { EmptyState } from "../components/EmptyState";
import { GET_BUILDERS } from "../graphql/queries";

const SKILL_OPTIONS = [
  { value: "", label: "All skills" },
  { value: "FRONTEND", label: "Frontend" },
  { value: "BACKEND", label: "Backend" },
  { value: "FULLSTACK", label: "Full Stack" },
  { value: "MOBILE", label: "Mobile" },
  { value: "DESIGN", label: "Design" },
  { value: "PRODUCT", label: "Product" },
  { value: "MARKETING", label: "Marketing" },
  { value: "DEVOPS", label: "DevOps" },
  { value: "DATA", label: "Data" },
];

const AVAILABILITY_OPTIONS = [
  { value: "", label: "Any availability" },
  { value: "FULL_TIME", label: "Full time" },
  { value: "PART_TIME", label: "Part time" },
  { value: "WEEKENDS", label: "Weekends" },
  { value: "NOT_AVAILABLE", label: "Not available" },
];

type BuilderProfile = {
  userId: string;
  skills: string[];
  experienceLevel: string;
  availability: string;
  bio?: string | null;
  links: string[];
  user: { id: string; displayName: string; bio?: string | null };
};

export function BuildersDirectoryPage() {
  const [skill, setSkill] = useState("");
  const [availability, setAvailability] = useState("");

  const { data, loading } = useQuery(GET_BUILDERS, {
    variables: {
      skill: skill || undefined,
      availability: availability || undefined,
      limit: 40,
    },
    fetchPolicy: "cache-and-network",
  });

  const builders: BuilderProfile[] =
    (data as { builders: BuilderProfile[] } | undefined)?.builders ?? [];

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="directory-layout">
          <div className="directory-header">
            <h2 className="builder-page-title">Builder Directory</h2>
            <p className="builder-page-subtitle">
              Find collaborators by skill and availability.
            </p>
          </div>

          <div className="directory-filters">
            <div className="requests-filter" role="group" aria-label="Filter by skill">
              {SKILL_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  className={`requests-filter-btn${skill === value ? " requests-filter-btn--active" : ""}`}
                  onClick={() => setSkill(value)}
                >
                  {label}
                </button>
              ))}
            </div>

            <select
              className="form-input directory-availability-select"
              value={availability}
              onChange={(e) => setAvailability(e.target.value)}
              aria-label="Filter by availability"
            >
              {AVAILABILITY_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          {loading && builders.length === 0 ? (
            <div className="spinner" style={{ marginTop: "2rem" }} />
          ) : builders.length === 0 ? (
            <EmptyState
              icon="🔍"
              title="No builders found"
              description="Try adjusting your filters, or check back later."
            />
          ) : (
            <div className="builders-grid">
              {builders.map((b) => (
                <BuilderProfileCard key={b.userId} profile={b} showUser />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
