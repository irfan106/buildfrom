import { useMutation } from "@apollo/client/react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { CLAIM_IDEA } from "../graphql/mutations";
import { GET_IDEAS } from "../graphql/queries";
import { Button } from "./Button";

type Props = {
  ideaId: string;
  problemId: string;
  isClaimed: boolean;
  claimedByName?: string | null;
  projectId?: string | null;
};

/** Starts a project from an idea, or leads to the project somebody already started. */
export function ClaimIdeaButton({ ideaId, problemId, isClaimed, claimedByName, projectId }: Props) {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [claimIdea, { loading }] = useMutation(CLAIM_IDEA, {
    refetchQueries: [{ query: GET_IDEAS, variables: { problemId } }],
  });

  if (isClaimed) {
    const label = claimedByName ? `Built by ${claimedByName.split(" ")[0]}` : "Being built";
    return projectId
      ? <Button variant="outlined" to={`/projects/${projectId}`}>{label}</Button>
      : <Button variant="outlined" disabled>{label}</Button>;
  }

  async function handleClaim() {
    if (!currentUser) {
      navigate(`/login?next=${encodeURIComponent(`/problems/${problemId}`)}`);
      return;
    }
    try {
      const result = await claimIdea({ variables: { ideaId } });
      const id = (result.data as { claimIdea?: { id: string } } | undefined)?.claimIdea?.id;
      showToast("Project started.", "success");
      if (id) navigate(`/projects/${id}`);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "The project was not started. Try again.", "error");
    }
  }

  return <Button variant="outlined" onClick={handleClaim} loading={loading}>Claim and build</Button>;
}
