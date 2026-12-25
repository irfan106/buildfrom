import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { useAuth } from "../context/AuthContext";
import { Button } from "./Button";
import { useToast } from "../context/ToastContext";
import { JOIN_WAITLIST } from "../graphql/mutations";

type Props = {
  projectId: string;
  onJoined: (email: string) => void;
};

export function WaitlistForm({ projectId, onJoined }: Props) {
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState(currentUser?.email ?? "");
  const [joinWaitlist, { loading }] = useMutation(JOIN_WAITLIST);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    try {
      await joinWaitlist({
        variables: { input: { projectId, email: trimmed, source: "PROJECT_PAGE" } },
      });
      showToast("You are on the waitlist.", "success");
      onJoined(trimmed);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to join waitlist", "error");
    }
  }

  return (
    <form className="waitlist-form-row" onSubmit={handleSubmit} noValidate>
      <input
        type="email"
        className="form-input"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        aria-label="Email address for waitlist"
        required
      />
      <Button
        type="submit"
        fullWidth
        loading={loading}
        disabled={loading || !email.trim()}
      >
        {loading ? "Joining…" : "Join waitlist"}
      </Button>
    </form>
  );
}
