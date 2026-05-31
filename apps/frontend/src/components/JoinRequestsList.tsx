import { useMutation } from "@apollo/client/react";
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
      showToast(accept ? `${name} accepted` : `Request from ${name} rejected`, "success");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to respond", "error");
    }
  }

  if (requests.length === 0) return null;

  return (
    <section aria-label="Pending join requests" style={{ marginTop: "2rem" }}>
      <h3 className="section-heading">Join Requests ({requests.length})</h3>
      <div className="join-request-list">
        {requests.map((req) => (
          <div key={req.id} className="join-request-row">
            <div className="join-request-info">
              <div className="join-request-user">{req.user.displayName}</div>
              <p className="join-request-message">{req.message}</p>
              <span className="join-request-date">
                {new Date(req.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div className="join-request-actions">
              <Button
                size="sm"
                onClick={() => handleRespond(req.id, true, req.user.displayName)}
                disabled={loading}
                aria-label={`Accept ${req.user.displayName}'s request`}
              >
                Accept
              </Button>
              <Button
                variant="outlined"
                size="sm"
                onClick={() => handleRespond(req.id, false, req.user.displayName)}
                disabled={loading}
                aria-label={`Reject ${req.user.displayName}'s request`}
              >
                Reject
              </Button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
