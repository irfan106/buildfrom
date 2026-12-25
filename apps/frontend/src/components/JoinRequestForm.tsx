import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { REQUEST_TO_JOIN } from "../graphql/mutations";
import { Button } from "./Button";
import { GET_PROJECT } from "../graphql/queries";
import { useToast } from "../context/ToastContext";
import { Modal } from "./Modal";

type Props = {
  projectId: string;
  wasRejected?: boolean;
  onClose: () => void;
};

export function JoinRequestForm({ projectId, wasRejected, onClose }: Props) {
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
      setError("Message needs 10 to 500 characters");
      return;
    }
    try {
      await requestToJoin({ variables: { projectId, message: msg } });
      showToast("Request sent.", "success");
      onClose();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to send request", "error");
    }
  }

  return (
    <Modal title="Ask to join" onClose={onClose}>
      <form onSubmit={handleSubmit} noValidate>
        {wasRejected && <p>The builder said no to your last request. You can ask again.</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="form-field">
          <label className="form-label" htmlFor="join-message">What would you help with?</label>
          <textarea
            id="join-message"
            className="form-textarea"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows={5}
            maxLength={500}
            placeholder="What you are good at, and how much time you have"
            aria-required="true"
          />
          <span className="char-counter">{message.length}/500</span>
        </div>
        <div className="modal-actions">
          <Button variant="outlined" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading} disabled={message.trim().length < 10}>Send request</Button>
        </div>
      </form>
    </Modal>
  );
}
