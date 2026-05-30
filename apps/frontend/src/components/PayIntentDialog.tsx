import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { useToast } from "../context/ToastContext";
import { RECORD_PAY_INTENT } from "../graphql/mutations";

const PRICE_OPTIONS = [
  { value: "", label: "— Not sure yet —" },
  { value: "FREE_ONLY", label: "Free only" },
  { value: "UNDER_10", label: "Under $10/mo" },
  { value: "UNDER_50", label: "Under $50/mo" },
  { value: "UNDER_200", label: "Under $200/mo" },
  { value: "MORE_THAN_200", label: "$200+/mo" },
];

export type PayIntentResult = {
  id: string;
  priceWillingness: string | null;
  note: string | null;
};

type Props = {
  projectId: string;
  existing?: { priceWillingness: string | null; note?: string | null } | null;
  onRecorded: (intent: PayIntentResult) => void;
  onClose: () => void;
};

export function PayIntentDialog({ projectId, existing, onRecorded, onClose }: Props) {
  const { showToast } = useToast();
  const [priceWillingness, setPriceWillingness] = useState(existing?.priceWillingness ?? "");
  const [note, setNote] = useState(existing?.note ?? "");
  const [recordPayIntent, { loading }] = useMutation(RECORD_PAY_INTENT);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const trimmedNote = note.trim();
    if (trimmedNote.length > 500) {
      showToast("Note must be ≤500 characters", "error");
      return;
    }
    try {
      const result = await recordPayIntent({
        variables: {
          input: {
            projectId,
            priceWillingness: priceWillingness || undefined,
            note: trimmedNote || undefined,
          },
        },
      });
      const intent = (result.data as { recordPayIntent: PayIntentResult }).recordPayIntent;
      showToast("Recorded — thanks for the signal!", "success");
      onRecorded(intent);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to record intent", "error");
    }
  }

  return (
    <div
      className="modal-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div className="modal-dialog" role="dialog" aria-modal="true" aria-labelledby="pay-intent-title">
        <div className="modal-header">
          <h3 id="pay-intent-title" className="modal-title">💰 I'd pay for this</h3>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">✕</button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label className="form-label">
              How much would you pay?{" "}
              <span className="form-label-hint">(optional)</span>
            </label>
            <select
              className="form-input"
              value={priceWillingness}
              onChange={(e) => setPriceWillingness(e.target.value)}
            >
              {PRICE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label">
              Anything else?{" "}
              <span className="form-label-hint">(optional, ≤500 chars)</span>
            </label>
            <textarea
              className="form-textarea"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="What would make this worth paying for?"
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-ghost" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? "Saving…" : existing ? "Update intent" : "Record intent"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
