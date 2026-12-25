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
    <div className="evb" role="status">
      <span className="evb-text">
        Confirm your email. We sent a link to <strong>{currentUser.email}</strong>.
      </span>
      {sent
        ? <span className="evb-action">Sent again</span>
        : <button type="button" className="evb-action" onClick={handleResend} disabled={sending}>{sending ? "Sending…" : "Send again"}</button>}
    </div>
  );
}
