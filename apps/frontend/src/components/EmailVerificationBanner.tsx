import { useState } from "react";
import { sendEmailVerification } from "firebase/auth";
import { auth } from "../lib/firebaseClient";
import { useAuth } from "../context/AuthContext";
import "./EmailVerificationBanner.css";

export function EmailVerificationBanner() {
  const { currentUser } = useAuth();
  const [sent, setSent] = useState(false);
  const [sending, setSending] = useState(false);

  if (!currentUser || currentUser.emailVerified) return null;

  async function handleResend() {
    if (!currentUser || sending || sent) return;
    setSending(true);
    try {
      await sendEmailVerification(currentUser);
      setSent(true);
    } catch {
      // silent — Firebase rate-limits resend attempts
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="evb" role="alert">
      <svg className="evb-icon" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="10"/>
        <line x1="12" y1="8" x2="12" y2="12"/>
        <line x1="12" y1="16" x2="12.01" y2="16"/>
      </svg>
      <span className="evb-text">
        Verify your email address to unlock all features.
        Check your inbox for <strong>{currentUser.email}</strong>.
      </span>
      {sent ? (
        <span className="evb-sent">Email sent!</span>
      ) : (
        <button className="evb-btn" onClick={handleResend} disabled={sending}>
          {sending ? "Sending…" : "Resend"}
        </button>
      )}
    </div>
  );
}
