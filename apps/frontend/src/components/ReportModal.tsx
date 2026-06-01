import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { REPORT_CONTENT } from "../graphql/mutations";
import "./ReportModal.css";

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
      showToast("Report submitted. Thank you.", "success");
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
    <div className="report-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-label="Report content">
      <div className="report-modal" onClick={(e) => e.stopPropagation()}>
        <h2 className="report-title">Report content</h2>
        <p className="report-sub">Help us keep BuildFrom safe. Reports are reviewed by our team.</p>
        <form onSubmit={handleSubmit}>
          <div className="report-field">
            <label className="report-label" htmlFor="report-reason">Reason</label>
            <select
              id="report-reason"
              className="report-select"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            >
              {REASONS.map((r) => (
                <option key={r.value} value={r.value}>{r.label}</option>
              ))}
            </select>
          </div>
          <div className="report-field">
            <label className="report-label" htmlFor="report-notes">Additional context <span className="report-optional">(optional)</span></label>
            <textarea
              id="report-notes"
              className="report-textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              maxLength={500}
              placeholder="Describe the issue…"
            />
          </div>
          <div className="report-actions">
            <button type="button" className="report-cancel" onClick={onClose}>Cancel</button>
            <button type="submit" className="report-submit" disabled={loading}>
              {loading ? "Submitting…" : "Submit report"}
            </button>
          </div>
        </form>
      </div>
    </div>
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
        className={className ?? "report-trigger"}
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
