import { useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@apollo/client/react";
import type { BuilderProfile, ListedBuilder } from "../components/BuilderCard";
import { BuilderProfileForm, type BuilderProfileInput } from "../components/BuilderProfileForm";
import { EmptyState } from "../components/EmptyState";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { useToast } from "../context/ToastContext";
import { UPSERT_BUILDER_PROFILE } from "../graphql/mutations";
import { GET_ME, GET_USER_PROJECTS } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";

type MeData = { me: { id: string; displayName: string; builderProfile?: BuilderProfile | null } | null };

export function EditBuilderProfilePage() {
  usePageTitle("Builder profile");
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { data, loading, refetch } = useQuery<MeData>(GET_ME);
  const me = data?.me;
  const { data: projectData } = useQuery<{ user: { projects: ListedBuilder["projects"] } | null }>(GET_USER_PROJECTS, { variables: { id: me?.id }, skip: !me });
  const [upsertProfile, { loading: saving }] = useMutation(UPSERT_BUILDER_PROFILE, { refetchQueries: [{ query: GET_ME }] });

  async function handleSubmit(input: BuilderProfileInput) {
    await upsertProfile({ variables: { input } });
    showToast("Builder profile saved.", "success");
    navigate(`/profile/${me!.id}`);
  }

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <header className="page-head">
          <h1 className="page-title page-title--large">Builder profile</h1>
          <p className="page-lede">Shown in the builder list, so people know what to ask you.</p>
        </header>
        {loading && !me ? (
          <div className="spinner" role="status" aria-label="Loading" />
        ) : !me ? (
          <EmptyState title="Your profile did not load" description="Check your connection, then try again." action={{ label: "Try again", onClick: () => refetch() }} />
        ) : (
          <BuilderProfileForm
            initial={me.builderProfile}
            person={{ id: me.id, displayName: me.displayName, projects: projectData?.user?.projects ?? [] }}
            onSubmit={handleSubmit}
            loading={saving}
          />
        )}
      </div>
      <Footer />
    </>
  );
}
