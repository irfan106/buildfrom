import { useMutation } from "@apollo/client/react";
import { useNavigate, Link } from "react-router-dom";
import { CLAIM_IDEA } from "../graphql/mutations";
import { GET_IDEAS } from "../graphql/queries";
import { useToast } from "../context/ToastContext";

type Props = {
  ideaId: string;
  problemId: string;
  isClaimed: boolean;
  claimedByName?: string | null;
  projectId?: string | null;
  isLoggedIn: boolean;
};

export function ClaimIdeaButton({
  ideaId,
  problemId,
  isClaimed,
  claimedByName,
  projectId,
  isLoggedIn,
}: Props) {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [claimIdea, { loading }] = useMutation(CLAIM_IDEA, {
    refetchQueries: [{ query: GET_IDEAS, variables: { problemId } }],
  });

  if (isClaimed) {
    const label = claimedByName ? `Claimed by ${claimedByName}` : "Claimed";
    return projectId ? (
      <span className="idea-claimed-badge">
        <Link to={`/projects/${projectId}`} className="idea-claimed-link">
          🔨 {label}
        </Link>
      </span>
    ) : (
      <span className="idea-claimed-badge">🔨 {label}</span>
    );
  }

  if (!isLoggedIn) {
    return (
      <Link to="/login" className="idea-claim-link" title="Sign in to claim this idea">
        Sign in to claim
      </Link>
    );
  }

  async function handleClaim() {
    try {
      const result = await claimIdea({ variables: { ideaId } });
      const pid = (result.data as { claimIdea?: { id: string } } | undefined)?.claimIdea?.id;
      showToast("Idea claimed! Project created.", "success");
      if (pid) navigate(`/projects/${pid}`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to claim idea", "error");
    }
  }

  return (
    <button
      className="idea-claim-btn"
      onClick={handleClaim}
      disabled={loading}
      aria-label="Claim this idea and start building"
    >
      {loading ? "Claiming…" : "🚀 Claim & build"}
    </button>
  );
}
