import "./EditBuilderProfilePage.css";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { BuilderProfileForm } from "../components/BuilderProfileForm";
import { useToast } from "../context/ToastContext";
import { GET_ME } from "../graphql/queries";
import { UPSERT_BUILDER_PROFILE } from "../graphql/mutations";

type BuilderProfile = {
  skills: string[];
  experienceLevel: string;
  availability: string;
  bio?: string | null;
  links: string[];
  lookingFor?: string[];
  focusAreas?: string[];
  timezone?: string | null;
};

type MeData = {
  me: {
    id: string;
    displayName: string;
    builderProfile?: BuilderProfile | null;
  } | null;
};

export function EditBuilderProfilePage() {
  const navigate = useNavigate();
  const { showToast } = useToast();

  const { data, loading } = useQuery(GET_ME);
  const [upsertProfile, { loading: saving }] = useMutation(UPSERT_BUILDER_PROFILE, {
    refetchQueries: [{ query: GET_ME }],
  });

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="page-shell"><div className="spinner" /></div>
      </>
    );
  }

  const me = (data as MeData | undefined)?.me;
  if (!me) {
    return (
      <>
        <Navbar />
        <div className="page-shell" style={{ textAlign: "center", paddingTop: "4rem" }}>
          <p style={{ color: "var(--light-text-muted)" }}>Could not load profile. Please try signing out and back in.</p>
        </div>
      </>
    );
  }

  async function handleSubmit(input: {
    skills: string[];
    experienceLevel: string;
    availability: string;
    bio?: string;
    links: string[];
    lookingFor: string[];
    focusAreas: string[];
    timezone?: string;
  }) {
    await upsertProfile({ variables: { input } });
    showToast("Builder profile saved", "success");
    navigate(`/profile/${me!.id}`);
  }

  const isNew = !me.builderProfile;

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="builder-edit-layout">

          {/* Form card */}
          <div className="builder-edit-card">
            <div className="builder-edit-header">
              <span className="section-pill">{isNew ? "New" : "Edit"}</span>
              <h1 className="builder-edit-title">Builder Profile</h1>
              <p className="builder-edit-subtitle">
                {isNew
                  ? "Tell problem posters who you are, what you can build, and how to work with you."
                  : "Keep your profile up to date so the right collaborators can find you."}
              </p>
            </div>
            <BuilderProfileForm
              initial={me.builderProfile ?? undefined}
              onSubmit={handleSubmit}
              loading={saving}
            />
          </div>

          {/* Sidebar */}
          <aside className="builder-edit-sidebar">
            <div className="builder-edit-tips">
              <h3 className="builder-tips-title">What gets you noticed</h3>
              <ul className="builder-tips-list">
                <li>
                  <span className="builder-tip-icon">🎯</span>
                  <div>
                    <strong>Be honest about skills</strong>
                    <p>Only pick skills you can actually deliver on. Overstating leads to bad matches.</p>
                  </div>
                </li>
                <li>
                  <span className="builder-tip-icon">✍️</span>
                  <div>
                    <strong>Write a real bio</strong>
                    <p>Mention what you've shipped before. "I built X for Y" is infinitely better than "Passionate developer."</p>
                  </div>
                </li>
                <li>
                  <span className="builder-tip-icon">🔗</span>
                  <div>
                    <strong>Add your GitHub or portfolio</strong>
                    <p>Links are the fastest credibility signal. Founders will click them before reaching out.</p>
                  </div>
                </li>
                <li>
                  <span className="builder-tip-icon">📡</span>
                  <div>
                    <strong>Set accurate availability</strong>
                    <p>If you say full-time but can only do weekends, the collaboration fails before it starts.</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="builder-edit-tips builder-edit-tips--collab">
              <h3 className="builder-tips-title">Collaboration types</h3>
              <dl className="builder-collab-guide">
                <dt>Co-founder</dt>
                <dd>Equity split, long-term, building together from day one</dd>
                <dt>Contractor</dt>
                <dd>Paid engagement, defined scope, no equity</dd>
                <dt>Side project</dt>
                <dd>Low commitment, learn & build something interesting</dd>
                <dt>Open source</dt>
                <dd>Community contribution, no pay or equity</dd>
              </dl>
            </div>
          </aside>
        </div>
      </div>
      <Footer />
    </>
  );
}
