import { useMutation } from "@apollo/client/react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { LEAVE_WAITLIST } from "../graphql/mutations";

type Props = {
  projectId: string;
  email: string;
  onLeft: () => void;
};

export function WaitlistJoinedBadge({ projectId, email, onLeft }: Props) {
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [leaveWaitlist, { loading }] = useMutation(LEAVE_WAITLIST);

  async function handleLeave() {
    if (!window.confirm("Leave the waitlist?")) return;
    try {
      await leaveWaitlist({ variables: { projectId } });
      showToast("Left the waitlist", "success");
      onLeft();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to leave waitlist", "error");
    }
  }

  return (
    <div className="waitlist-joined-badge">
      <span className="waitlist-joined-check" aria-hidden="true">✓</span>
      <div className="waitlist-joined-body">
        <span className="waitlist-joined-text">You're on the waitlist</span>
        <span className="waitlist-joined-email">{email}</span>
      </div>
      {currentUser && (
        <button
          type="button"
          className="waitlist-leave-btn"
          onClick={handleLeave}
          disabled={loading}
        >
          {loading ? "Leaving…" : "Leave"}
        </button>
      )}
    </div>
  );
}
