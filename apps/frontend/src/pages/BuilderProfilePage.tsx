import "../styles/detail-page.css";
import { useParams, Link } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { BuilderProfileCard } from "../components/BuilderProfileCard";
import { EmptyState } from "../components/EmptyState";
import { GET_BUILDER_PROFILE } from "../graphql/queries";

type ProfileData = {
  builderProfile: {
    userId: string;
    skills: string[];
    experienceLevel: string;
    availability: string;
    bio?: string | null;
    links: string[];
    user: { id: string; displayName: string; bio?: string | null };
  } | null;
};

export function BuilderProfilePage() {
  const { userId } = useParams<{ userId: string }>();
  const { data, loading } = useQuery(GET_BUILDER_PROFILE, { variables: { userId } });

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

  const profile = (data as ProfileData | undefined)?.builderProfile;

  if (!profile) {
    return (
      <>
        <Navbar />
        <div className="page-shell">
          <EmptyState
            icon="👷"
            title="No builder profile"
            description="This user hasn't set up a builder profile yet."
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
          <Link to={`/profile/${profile.userId}`} className="detail-back">
            ← Back to profile
          </Link>
          <BuilderProfileCard profile={profile} showUser />
        </div>
      </div>
    </>
  );
}
