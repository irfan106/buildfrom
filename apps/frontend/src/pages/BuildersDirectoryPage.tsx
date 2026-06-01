import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { BuilderProfileCard } from "../components/BuilderProfileCard";
import { EmptyState } from "../components/EmptyState";
import { GET_BUILDERS } from "../graphql/queries";

const SKILL_OPTIONS = [
  { value: "",          label: "All skills" },
  { value: "FRONTEND",  label: "Frontend" },
  { value: "BACKEND",   label: "Backend" },
  { value: "FULLSTACK", label: "Full Stack" },
  { value: "MOBILE",    label: "Mobile" },
  { value: "DESIGN",    label: "Design" },
  { value: "PRODUCT",   label: "Product" },
  { value: "MARKETING", label: "Marketing" },
  { value: "DEVOPS",    label: "DevOps" },
  { value: "DATA",      label: "Data" },
];

const AVAILABILITY_OPTIONS = [
  { value: "",             label: "Any availability" },
  { value: "FULL_TIME",    label: "Full time" },
  { value: "PART_TIME",    label: "Part time" },
  { value: "WEEKENDS",     label: "Weekends" },
  { value: "NOT_AVAILABLE",label: "Not available" },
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
  const [skill, setSkill]               = useState("");
  const [availability, setAvailability] = useState("");

  const { data, loading } = useQuery(GET_BUILDERS, {
    variables: { skill: skill || undefined, availability: availability || undefined, limit: 40 },
    fetchPolicy: "cache-and-network",
  });

  const builders: BuilderProfile[] =
    (data as { builders: BuilderProfile[] } | undefined)?.builders ?? [];

  const countLabel = loading ? "" : ` · ${builders.length} builder${builders.length !== 1 ? "s" : ""}`;

  return (
    <>
      <Navbar />
      <div className="page-shell">

        <div className="directory-header">
          <span className="section-pill">Directory</span>
          <h1 className="builder-page-title">Builder Directory</h1>
          <div className="directory-header-row">
            <p className="builder-page-subtitle">
              Find collaborators by skill and availability{countLabel}
            </p>
            <Link to="/me/builder" className="directory-profile-cta">
              Add your profile →
            </Link>
          </div>
        </div>

        {/* Filters */}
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

          <div className="directory-avail-row">
            <span className="directory-avail-label">Availability</span>
            <div className="requests-filter" role="group" aria-label="Filter by availability">
              {AVAILABILITY_OPTIONS.map(({ value, label }) => (
                <button
                  key={value}
                  className={`requests-filter-btn${availability === value ? " requests-filter-btn--active" : ""}`}
                  onClick={() => setAvailability(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Grid */}
        {loading && builders.length === 0 ? (
          <div className="builders-grid">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="skeleton-card builder-profile-card">
                <div className="builder-card-header">
                  <div className="skeleton" style={{ width: 44, height: 44, borderRadius: "50%", flexShrink: 0 }} />
                  <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
                    <div className="skeleton skel-line skel-line--lg skel-line--w-60" />
                    <div className="skeleton skel-line skel-line--w-30" />
                  </div>
                </div>
                <div className="skeleton skel-line skel-line--w-full" />
                <div className="skeleton skel-line skel-line--w-75" />
                <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
                  {[48, 64, 56].map((w, j) => (
                    <div key={j} className="skeleton" style={{ height: 22, width: w, borderRadius: 999 }} />
                  ))}
                </div>
              </div>
            ))}
          </div>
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
      <Footer />
    </>
  );
}
