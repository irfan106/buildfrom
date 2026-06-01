import "./WelcomePage.css";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation, useLazyQuery } from "@apollo/client/react";
import { useAuth } from "../context/AuthContext";
import { GET_ME, GET_PROBLEMS } from "../graphql/queries";
import { COMPLETE_ONBOARDING } from "../graphql/mutations";

const INTEREST_TAGS = [
  "saas", "b2b", "b2c", "mobile", "web", "api", "automation",
  "analytics", "ai", "productivity", "workflow", "collaboration",
  "communication", "design", "devtools", "e-commerce", "fintech",
  "health", "education", "marketplace", "onboarding", "mvp",
  "validation", "founders", "builders", "community", "open-source",
];

const STEP_LABELS = ["Pick interests", "Preview", "Let's go"];

type Problem = { id: string; title: string; tags: string[] };

export function WelcomePage() {
  const { currentUser, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);

  const { data: meData, loading: meLoading } = useQuery(GET_ME, {
    skip: !currentUser,
  });

  const [completeOnboarding, { loading: completing }] = useMutation(COMPLETE_ONBOARDING);

  const [loadProblems, { data: previewData, loading: previewLoading }] = useLazyQuery(GET_PROBLEMS);

  useEffect(() => {
    if (authLoading) return;
    if (!currentUser) { navigate("/login", { replace: true }); return; }
    if (!meLoading && (meData as any)?.me?.onboarded) {
      navigate("/feed", { replace: true });
    }
  }, [authLoading, currentUser, meData, meLoading, navigate]);

  function toggleTag(tag: string) {
    setSelected((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag].slice(0, 8)
    );
  }

  function handleStep1Continue() {
    if (selected.length === 0) return;
    loadProblems({ variables: { tag: selected[0], limit: 5, sort: "TRENDING" } });
    setStep(2);
  }

  async function handleFinish(destination: "/feed" | "/post") {
    try {
      await completeOnboarding({ variables: { interests: selected } });
    } catch {
      // non-blocking
    }
    navigate(destination, { replace: true });
  }

  const previewProblems: Problem[] = (previewData as any)?.problems ?? [];

  if (authLoading) return <div className="spinner" />;

  const brandCopy = [
    { headline: <>Your feed,{"\n"}your way</>, sub: "Tell us what you care about and we'll personalize your experience." },
    { headline: <>Problems worth{"\n"}solving</>, sub: "Here's a preview of what's waiting for a solution in your areas." },
    { headline: <>You're ready{"\n"}to build</>, sub: "Post a problem, discover projects, or just explore what's happening." },
  ];
  const { headline, sub } = brandCopy[step - 1];

  return (
    <div className="welcome-wrap">
      <div className="welcome-split">

        {/* ── Brand panel ── */}
        <div className="welcome-brand">
          <div className="welcome-brand-logo">
            <svg viewBox="0 0 36 36" width="22" height="22" fill="none" aria-hidden="true">
              <rect x="3" y="3" width="7" height="30" rx="3" fill="#fefae0"/>
              <circle cx="17.5" cy="11" r="8" fill="#8aab8e" clipPath="url(#wb-upper)"/>
              <circle cx="19" cy="25.5" r="10" fill="#d4a373" clipPath="url(#wb-lower)"/>
              <defs>
                <clipPath id="wb-upper"><rect x="10" y="3" width="20" height="15.5"/></clipPath>
                <clipPath id="wb-lower"><rect x="10" y="17.5" width="22" height="16"/></clipPath>
              </defs>
            </svg>
            <span className="welcome-brand-logo-name">BuildFrom</span>
          </div>

          <div className="welcome-brand-body">
            <div className="welcome-brand-step-badge">
              <span className="welcome-brand-step-dot" />
              <span className="welcome-brand-step-text">Step {step} of 3</span>
            </div>

            <h2 className="welcome-brand-headline" style={{ whiteSpace: "pre-line" }}>
              {headline}
            </h2>
            <p className="welcome-brand-sub">{sub}</p>
          </div>

          <div className="welcome-step-track">
            {STEP_LABELS.map((label, i) => {
              const s = i + 1;
              return (
                <div
                  key={s}
                  className={`welcome-step-row${step === s ? " welcome-step-row--active" : s < step ? " welcome-step-row--done" : ""}`}
                >
                  <span className="welcome-step-pip" />
                  <span className="welcome-step-row-label">{label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Content panel ── */}
        <div className="welcome-content">
          <div className="welcome-inner">

            {/* ── Step 1: Pick interests ── */}
            {step === 1 && (
              <>
                <div>
                  <div className="welcome-step-eyebrow">Step 1 of 3</div>
                  <h1 className="welcome-heading">Pick your interests</h1>
                </div>
                <p className="welcome-sub">Select topics you care about — we'll tailor your feed. Pick up to 8.</p>

                <div className="welcome-tag-grid">
                  {INTEREST_TAGS.map((tag) => {
                    const active = selected.includes(tag);
                    return (
                      <button
                        key={tag}
                        type="button"
                        className={`welcome-tag-chip${active ? " welcome-tag-chip--selected" : ""}`}
                        onClick={() => toggleTag(tag)}
                        aria-pressed={active}
                      >
                        <svg className="welcome-tag-chip-check" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                          <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                        {tag}
                      </button>
                    );
                  })}
                </div>

                <div className="welcome-selection-row">
                  {selected.length > 0 ? (
                    <span className="welcome-selection-hint">
                      {selected.length} selected
                      {selected.length === 8 && (
                        <span className="welcome-selection-hint-max">(max reached)</span>
                      )}
                    </span>
                  ) : (
                    <span className="welcome-selection-hint" style={{ opacity: 0 }}>0</span>
                  )}
                </div>

                <div className="welcome-actions">
                  <button
                    type="button"
                    className="welcome-btn welcome-btn--primary"
                    onClick={handleStep1Continue}
                    disabled={selected.length === 0}
                  >
                    Continue →
                  </button>
                  <button
                    type="button"
                    className="welcome-btn welcome-btn--ghost"
                    onClick={() => setStep(3)}
                  >
                    Skip for now
                  </button>
                </div>
              </>
            )}

            {/* ── Step 2: Preview ── */}
            {step === 2 && (
              <>
                <div>
                  <div className="welcome-step-eyebrow">Step 2 of 3</div>
                  <h1 className="welcome-heading">
                    Problems in{" "}
                    <span className="welcome-heading-accent">{selected[0]}</span>
                  </h1>
                </div>
                <p className="welcome-sub">Real problems the community is working on — waiting for builders like you.</p>

                {previewLoading ? (
                  <div className="welcome-preview-loading">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="welcome-preview-skeleton" />
                    ))}
                  </div>
                ) : previewProblems.length > 0 ? (
                  <ul className="welcome-preview-list">
                    {previewProblems.map((p, i) => (
                      <li key={p.id} className="welcome-preview-item">
                        <span className="welcome-preview-index">{i + 1}</span>
                        <span className="welcome-preview-title">{p.title}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="welcome-preview-empty">
                    No problems tagged <strong>{selected[0]}</strong> yet.<br />
                    Be the first to post one after you finish setup.
                  </div>
                )}

                <div className="welcome-actions">
                  <button
                    type="button"
                    className="welcome-btn welcome-btn--primary"
                    onClick={() => setStep(3)}
                  >
                    Continue →
                  </button>
                  <button
                    type="button"
                    className="welcome-btn welcome-btn--ghost"
                    onClick={() => setStep(1)}
                  >
                    ← Back
                  </button>
                </div>
              </>
            )}

            {/* ── Step 3: Done ── */}
            {step === 3 && (
              <>
                <div>
                  <div className="welcome-step-eyebrow">Step 3 of 3</div>
                  <h1 className="welcome-heading">All set!</h1>
                </div>

                {selected.length > 0 ? (
                  <div className="welcome-finish-summary">
                    Your feed will be personalized around{" "}
                    <strong>{selected.slice(0, 3).join(", ")}{selected.length > 3 ? ` + ${selected.length - 3} more` : ""}</strong>.
                    You can update these any time in Settings.
                  </div>
                ) : (
                  <p className="welcome-sub">Your feed is ready. Start exploring or post your first problem.</p>
                )}

                <div className="welcome-cta-grid">
                  <button
                    type="button"
                    className="welcome-cta-card"
                    onClick={() => handleFinish("/post")}
                    disabled={completing}
                  >
                    <span className="welcome-cta-icon" aria-hidden="true">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="12" y1="5" x2="12" y2="19" />
                        <line x1="5" y1="12" x2="19" y2="12" />
                      </svg>
                    </span>
                    <span className="welcome-cta-label">Post a problem</span>
                    <span className="welcome-cta-desc">Share something you've been dealing with</span>
                  </button>

                  <button
                    type="button"
                    className="welcome-cta-card"
                    onClick={() => handleFinish("/feed")}
                    disabled={completing}
                  >
                    <span className="welcome-cta-icon" aria-hidden="true">
                      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
                        <polyline points="9 22 9 12 15 12 15 22" />
                      </svg>
                    </span>
                    <span className="welcome-cta-label">Browse the feed</span>
                    <span className="welcome-cta-desc">See what the community is working on</span>
                  </button>
                </div>

                {selected.length === 0 && (
                  <button
                    type="button"
                    className="welcome-btn welcome-btn--ghost welcome-btn--sm"
                    onClick={() => setStep(1)}
                  >
                    ← Pick interests first
                  </button>
                )}
              </>
            )}

          </div>
        </div>
      </div>
    </div>
  );
}
