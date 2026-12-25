import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { REPORT_CONTENT } from "../graphql/mutations";
import { Button } from "./Button";
import { Modal } from "./Modal";
import { Select } from "./Select";

export type ReportTargetType = "PROBLEM" | "IDEA" | "COMMENT" | "PROJECT" | "BUILDER_PROFILE";

const REASONS: { value: string; label: string }[] = [
  { value: "SPAM",                 label: "Spam or self-promotion" },
  { value: "HARASSMENT",           label: "Harassment or bullying" },
  { value: "HATE_SPEECH",          label: "Hate speech or slurs" },
  { value: "MISINFORMATION",       label: "Misinformation" },
  { value: "INAPPROPRIATE_CONTENT",label: "Inappropriate content" },
  { value: "COPYRIGHT",            label: "Copyright violation" },
  { value: "OTHER",                label: "Other" },
];

type Props = {
  targetType: ReportTargetType;
  targetId: string;
  onClose: () => void;
};

export function ReportModal({ targetType, targetId, onClose }: Props) {
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [reason, setReason] = useState("SPAM");
  const [notes, setNotes] = useState("");

  const [submit, { loading }] = useMutation(REPORT_CONTENT, {
    onCompleted: () => {
      showToast("Report sent.", "success");
      onClose();
    },
    onError: (e) => showToast(e.message, "error"),
  });

  if (!currentUser) return null;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submit({ variables: { input: { targetType, targetId, reason, notes: notes.trim() || null } } });
  }

  return (
    <Modal title="Report this" onClose={onClose}>
      <form onSubmit={handleSubmit}>
        <div className="form-field">
          <label className="form-label" htmlFor="report-reason">What is wrong with it?</label>
          <Select id="report-reason" value={reason} options={REASONS} onChange={setReason} />
        </div>
        <div className="form-field">
          <label className="form-label" htmlFor="report-notes">Details <span className="form-label-hint">Optional</span></label>
          <textarea id="report-notes" className="form-textarea" value={notes} onChange={(e) => setNotes(e.target.value)} rows={3} maxLength={500} />
        </div>
        <div className="modal-actions">
          <Button variant="outlined" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={loading}>Send report</Button>
        </div>
      </form>
    </Modal>
  );
}

type TriggerProps = {
  targetType: ReportTargetType;
  targetId: string;
  className?: string;
};

export function ReportButton({ targetType, targetId, className }: TriggerProps) {
  const { currentUser } = useAuth();
  const [open, setOpen] = useState(false);

  if (!currentUser) return null;

  return (
    <>
      <button
        type="button"
        className={className ?? "text-btn"}
        onClick={() => setOpen(true)}
        aria-label="Report this content"
        title="Report"
      >
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/>
          <line x1="4" y1="22" x2="4" y2="15"/>
        </svg>
        Report
      </button>
      {open && <ReportModal targetType={targetType} targetId={targetId} onClose={() => setOpen(false)} />}
    </>
  );
}
