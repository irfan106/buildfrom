import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { useToast } from "../context/ToastContext";
import { RECORD_PAY_INTENT } from "../graphql/mutations";
import { Button } from "./Button";
import { Modal } from "./Modal";
import { Select } from "./Select";

const PRICE_OPTIONS = [
  { value: "", label: "Not sure yet" },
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
      showToast("Keep the note under 500 characters.", "error");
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
      showToast("Saved. The builder can see it.", "success");
      onRecorded(intent);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Could not save. Try again.", "error");
    }
  }

  return (
    <Modal title="Would you pay for this?" onClose={onClose}>
        <form onSubmit={handleSubmit} noValidate>
          <div className="form-field">
            <label className="form-label" htmlFor="pay-intent-dialog-1">
              How much would you pay?{" "}
              <span className="form-label-hint">Optional</span>
            </label>
            <Select id="pay-intent-dialog-1" value={priceWillingness} options={PRICE_OPTIONS} onChange={setPriceWillingness} />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="pay-intent-dialog-2">
              What would make it worth it?{" "}
              <span className="form-label-hint">Optional</span>
            </label>
            <textarea id="pay-intent-dialog-2"
              className="form-textarea"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              maxLength={500}
            />
          </div>

          <div className="modal-actions">
            <Button variant="outlined" onClick={onClose}>Cancel</Button>
            <Button type="submit" loading={loading}>
              Save
            </Button>
          </div>
        </form>
    </Modal>
  );
}
