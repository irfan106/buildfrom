import "./ProblemActions.css";
import { useLocation, useNavigate } from "react-router-dom";
import { useMutation } from "@apollo/client/react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useSavedProblems } from "../hooks/useSavedProblems";
import { VALIDATE_PROBLEM } from "../graphql/mutations";

export type Validation = "FACE_THIS" | "NOT_RELEVANT";

/** Returns true if signed in; otherwise sends the person to sign in and back again. */
function useRequireAccount() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  return () => {
    if (currentUser) return true;
    navigate(`/login?next=${encodeURIComponent(pathname + search)}`);
    return false;
  };
}

export function useValidate(problemId: string) {
  const requireAccount = useRequireAccount();
  const { showToast } = useToast();
  const [mutate, { loading }] = useMutation(VALIDATE_PROBLEM);

  async function validate(type: Validation) {
    if (!requireAccount()) return;
    try {
      await mutate({ variables: { problemId, type } });
    } catch {
      showToast("Your vote was not saved. Check your connection and try again.", "error");
    }
  }
  return { validate, loading };
}

type VoteButtonProps = { problemId: string; count: number; mine?: Validation | null; wide?: boolean; soft?: boolean };

export function VoteButton({ problemId, count, mine, wide = false, soft = false }: VoteButtonProps) {
  const { validate, loading } = useValidate(problemId);
  const voted = mine === "FACE_THIS";
  const label = voted ? "You have this problem too" : "I have this problem too";
  return (
    <button
      type="button"
      className={`vote ${wide ? "vote--wide" : "vote--compact"}${soft ? " vote--soft" : ""}${voted ? " is-voted" : ""}`}
      onClick={() => { if (!voted) validate("FACE_THIS"); }}
      disabled={loading}
      aria-pressed={voted}
      aria-label={`${label}. ${count} so far.`}
      title={label}
    >
      <svg width="12" height="8" viewBox="0 0 12 8" aria-hidden="true"><path d="M6 0.5L11.5 7.5H0.5z" /></svg>
      {wide && <span>{voted ? "You have this too" : "I have this too"}</span>}
      <span className="vote-count">{count.toLocaleString("en-US")}</span>
    </button>
  );
}

export function SaveButton({ problemId, boxed = false }: { problemId: string; boxed?: boolean }) {
  const { isSaved, toggleSaved } = useSavedProblems();
  const requireAccount = useRequireAccount();
  const { showToast } = useToast();
  const saved = isSaved(problemId);

  async function handleClick() {
    if (!requireAccount()) return;
    try {
      const nowSaved = await toggleSaved(problemId);
      showToast(nowSaved ? "Saved. Find it under Saved problems." : "Removed from saved problems.", "success");
    } catch {
      showToast("Could not update your saved problems. Try again.", "error");
    }
  }

  return (
    <button
      type="button"
      className={`action-btn${boxed ? " action-btn--boxed" : ""}${saved ? " is-saved" : ""}`}
      onClick={handleClick}
      aria-pressed={saved}
    >
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 2h9v12L8 10.6 3.5 14z" /></svg>
      {saved ? "Saved" : "Save"}
    </button>
  );
}

type ShareButtonProps = { path: string; title: string; small?: boolean };

export function ShareButton({ path, title, small = false }: ShareButtonProps) {
  const { showToast } = useToast();

  async function handleClick() {
    const url = `${window.location.origin}${path}`;
    // Phones have a real share sheet; on desktop a copied link is quicker.
    if (navigator.share && window.matchMedia("(pointer: coarse)").matches) {
      await navigator.share({ title, url }).catch(() => {});
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      showToast("Link copied.", "success");
    } catch {
      showToast("Your browser blocked copying. Copy the address from the address bar.", "error");
    }
  }

  return (
    <button type="button" className={`action-btn action-btn--boxed${small ? " action-btn--sm" : ""}`} onClick={handleClick}>
      <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M6.7 9.3a2.8 2.8 0 0 0 4 0l2.3-2.4a2.8 2.8 0 0 0-4-4l-.9.9M9.3 6.7a2.8 2.8 0 0 0-4 0L3 9.1a2.8 2.8 0 0 0 4 4l.9-.9" />
      </svg>
      Share
    </button>
  );
}
