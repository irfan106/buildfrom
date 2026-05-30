import "../styles/detail-page.css";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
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
        <div className="page-shell">
          <div className="spinner" />
        </div>
      </>
    );
  }

  const me = (data as MeData | undefined)?.me;
  if (!me) return null;

  async function handleSubmit(input: {
    skills: string[];
    experienceLevel: string;
    availability: string;
    bio?: string;
    links: string[];
  }) {
    await upsertProfile({ variables: { input } });
    showToast("Builder profile saved", "success");
    navigate(`/profile/${me!.id}`);
  }

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="detail-layout">
          <h2 className="builder-page-title">Builder Profile</h2>
          <p className="builder-page-subtitle">
            Let other builders know your skills and availability so they can find you for collaborations.
          </p>
          <BuilderProfileForm
            initial={me.builderProfile ?? undefined}
            onSubmit={handleSubmit}
            loading={saving}
          />
        </div>
      </div>
    </>
  );
}
