import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { REQUEST_TO_JOIN } from "../graphql/mutations";
import { Button } from "./Button";
import { GET_PROJECT } from "../graphql/queries";
import { useToast } from "../context/ToastContext";

type Props = {
  projectId: string;
  wasRejected?: boolean;
};

export function JoinRequestForm({ projectId, wasRejected }: Props) {
  const { showToast } = useToast();
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [requestToJoin, { loading }] = useMutation(REQUEST_TO_JOIN, {
    refetchQueries: [{ query: GET_PROJECT, variables: { id: projectId } }],
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const msg = message.trim();
    if (msg.length < 10 || msg.length > 500) {
      setError("Message must be 10–500 characters");
      return;
    }
    try {
      await requestToJoin({ variables: { projectId, message: msg } });
      showToast("Request sent!", "success");
      setMessage("");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to send request", "error");
    }
  }

  return (
    <div className="join-request-form">
      <h4 className="join-request-form-title">Request to join</h4>

      {wasRejected && (
        <p className="join-request-rejected-note">
          Your previous request was rejected. You may request again.
        </p>
      )}

      {error && <p className="form-error" role="alert">{error}</p>}

      <form onSubmit={handleSubmit} noValidate>
        <div className="form-field">
          <label className="form-label">
            Why do you want to join?{" "}
            <span className="form-label-hint">(10–500 chars)</span>
          </label>
          <textarea
            className="form-textarea"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={4}
            maxLength={500}
            placeholder="Describe your skills and how you can contribute…"
            aria-required="true"
          />
          <span className="char-counter">{message.length}/500</span>
        </div>
        <Button
          type="submit"
          loading={loading}
          disabled={loading || message.trim().length < 10}
        >
          {loading ? "Sending…" : "Send request"}
        </Button>
      </form>
    </div>
  );
}
