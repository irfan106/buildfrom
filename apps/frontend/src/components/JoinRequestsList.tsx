import { shortDate } from "../lib/format";
import { useMutation } from "@apollo/client/react";
import { Link } from "react-router-dom";
import { Avatar } from "./Avatar";
import { Button } from "./Button";
import { RESPOND_TO_JOIN_REQUEST } from "../graphql/mutations";
import { GET_PROJECT } from "../graphql/queries";
import { useToast } from "../context/ToastContext";

type PendingRequest = {
  id: string;
  userId: string;
  message: string;
  createdAt: string;
  user: { id: string; displayName: string };
};

type Props = {
  requests: PendingRequest[];
  projectId: string;
};

export function JoinRequestsList({ requests, projectId }: Props) {
  const { showToast } = useToast();
  const [respond, { loading }] = useMutation(RESPOND_TO_JOIN_REQUEST, {
    refetchQueries: [{ query: GET_PROJECT, variables: { id: projectId } }],
  });

  async function handleRespond(requestId: string, accept: boolean, name: string) {
    try {
      await respond({ variables: { requestId, accept } });
      showToast(accept ? `${name} accepted.` : `${name} declined.`, "success");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to respond", "error");
    }
  }

  if (requests.length === 0) return null;

  return (
    <section className="join-requests" aria-labelledby="requests-title">
      <h2 className="page-section-title" id="requests-title">Want to join <span>{requests.length}</span></h2>
      <ul className="problem-list">
        {requests.map((req) => (
          <li key={req.id}>
            <Avatar name={req.user.displayName} />
            <div>
              <Link to={`/profile/${req.user.id}`}>{req.user.displayName}</Link>
              <span>{shortDate(req.createdAt)}</span>
              <p>{req.message}</p>
            </div>
            <div>
              <Button size="sm" onClick={() => handleRespond(req.id, true, req.user.displayName)} disabled={loading} aria-label={`Accept ${req.user.displayName}`}>Accept</Button>
              <Button size="sm" variant="outlined" onClick={() => handleRespond(req.id, false, req.user.displayName)} disabled={loading} aria-label={`Decline ${req.user.displayName}`}>Decline</Button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
