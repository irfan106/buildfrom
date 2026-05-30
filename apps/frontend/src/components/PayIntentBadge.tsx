import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { useToast } from "../context/ToastContext";
import { CLEAR_PAY_INTENT } from "../graphql/mutations";
import { PayIntentDialog } from "./PayIntentDialog";
import type { PayIntentResult } from "./PayIntentDialog";

export const PRICE_LABELS: Record<string, string> = {
  FREE_ONLY: "Free only",
  UNDER_10: "Under $10/mo",
  UNDER_50: "Under $50/mo",
  UNDER_200: "Under $200/mo",
  MORE_THAN_200: "$200+/mo",
};

type Props = {
  projectId: string;
  intent: PayIntentResult;
  onUpdated: (intent: PayIntentResult) => void;
  onCleared: () => void;
};

export function PayIntentBadge({ projectId, intent, onUpdated, onCleared }: Props) {
  const { showToast } = useToast();
  const [editOpen, setEditOpen] = useState(false);
  const [clearPayIntent, { loading: clearing }] = useMutation(CLEAR_PAY_INTENT);

  async function handleClear() {
    if (!window.confirm("Clear your pay intent?")) return;
    try {
      await clearPayIntent({ variables: { projectId } });
      showToast("Pay intent cleared", "success");
      onCleared();
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Failed to clear intent", "error");
    }
  }

  return (
    <>
      <div className="pay-intent-active-badge">
        <span className="pay-intent-active-icon" aria-hidden="true">💰</span>
        <div className="pay-intent-active-body">
          <span className="pay-intent-active-text">You'd pay for this</span>
          {intent.priceWillingness && (
            <span className="pay-intent-active-range">
              {PRICE_LABELS[intent.priceWillingness] ?? intent.priceWillingness}
            </span>
          )}
        </div>
        <button
          type="button"
          className="pay-intent-action-btn"
          onClick={() => setEditOpen(true)}
        >
          Edit
        </button>
        <button
          type="button"
          className="pay-intent-action-btn pay-intent-action-btn--clear"
          onClick={handleClear}
          disabled={clearing}
        >
          {clearing ? "…" : "Clear"}
        </button>
      </div>

      {editOpen && (
        <PayIntentDialog
          projectId={projectId}
          existing={intent}
          onRecorded={(updated) => { onUpdated(updated); setEditOpen(false); }}
          onClose={() => setEditOpen(false)}
        />
      )}
    </>
  );
}
