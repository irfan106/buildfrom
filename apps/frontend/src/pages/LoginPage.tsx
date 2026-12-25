import "./LoginPage.css";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useQuery } from "@apollo/client/react";
import { Button } from "../components/Button";
import { LogoMark } from "../components/Logo";
import type { ProblemSummary } from "../components/ProblemDemandRow";
import { useAuth } from "../context/AuthContext";
import { GET_PROBLEMS } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { categoryLabel, hueClass } from "../lib/format";

const FIREBASE_ERRORS: Record<string, string> = {
  "auth/user-not-found": "The email or password is wrong.",
  "auth/wrong-password": "The email or password is wrong.",
  "auth/invalid-credential": "The email or password is wrong.",
  "auth/email-already-in-use": "This email already has an account. Sign in instead.",
  "auth/weak-password": "Use a password with at least 6 characters.",
  "auth/invalid-email": "This does not look like an email address.",
  "auth/missing-email": "Enter your email address.",
  "auth/missing-password": "Enter your password.",
  "auth/popup-closed-by-user": "The Google window closed before you signed in.",
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups and try again.",
  "auth/too-many-requests": "Too many tries. Wait a few minutes, then try again.",
  "auth/network-request-failed": "No connection. Check your network and try again.",
};

type Mode = "signin" | "signup" | "reset";

const COPY: Record<Mode, { title: string; lede: string; submit: string }> = {
  signin: { title: "Sign in", lede: "Pick up where you left off.", submit: "Sign in" },
  signup: { title: "Create your account", lede: "Post problems, vote for the ones you share, join a project.", submit: "Create account" },
  reset: { title: "Reset your password", lede: "We will email you a link to choose a new one.", submit: "Send reset link" },
};

/** Only paths inside this site are allowed as the place to go after signing in. */
function safeNext(raw: string | null) {
  return raw && /^\/(?![/\\])/.test(raw) ? raw : "/feed";
}

/** The problems with the most votes, so a visitor sees what the place is about. */
function TopProblems() {
  const { data } = useQuery<{ problems: ProblemSummary[] }>(GET_PROBLEMS, { variables: { sort: "MOST_VALIDATED", limit: 3 } });
  if (!data?.problems.length) return null;
  return (
    <section className="login-top">
      <h2>Most voted problems</h2>
      <ol>
        {data.problems.map((p) => (
          <li key={p.id}>
            <div>
              <Link to={`/problems/${p.id}`}>{p.title}</Link>
              {p.category && <span className={`cat ${hueClass(p.category)}`}>{categoryLabel(p.category)}</span>}
            </div>
            <p><strong>{p.validationCount}</strong> {p.validationCount === 1 ? "vote" : "votes"}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function errorCode(err: unknown) {
  return (err as { code?: string }).code ?? "";
}

export function LoginPage() {
  const { signIn, signUp, signInWithGoogle, resetPassword } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const nextPath = safeNext(params.get("next"));

  const [mode, setMode] = useState<Mode>(params.get("mode") === "signup" ? "signup" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [loading, setLoading] = useState(false);
  const { title, lede, submit } = COPY[mode];
  usePageTitle(title);

  function switchMode(next: Mode) {
    setMode(next);
    setError("");
    setSentTo("");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "signin") {
        await signIn(email.trim(), password);
        navigate(nextPath, { replace: true });
      } else if (mode === "signup") {
        if (!displayName.trim()) { setError("Enter the name other people will see."); return; }
        await signUp(email.trim(), password, displayName.trim());
        navigate("/welcome", { replace: true });
      } else {
        // The answer is the same whether or not the account exists, so emails cannot be probed.
        await resetPassword(email.trim()).catch((err) => { if (errorCode(err) !== "auth/user-not-found") throw err; });
        setSentTo(email.trim());
      }
    } catch (err: unknown) {
      setError(FIREBASE_ERRORS[errorCode(err)] ?? "That did not work. Try again in a moment.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogle() {
    setError("");
    try {
      const { isNewUser } = await signInWithGoogle();
      navigate(isNewUser ? "/welcome" : nextPath, { replace: true });
    } catch (err: unknown) {
      setError(FIREBASE_ERRORS[errorCode(err)] ?? "Google sign-in did not work. Try again.");
    }
  }

  return (
    <div className="login">
      <div className="login-inner">
        <Link to="/" className="login-home"><LogoMark /> BuildFrom</Link>
        <h1 className="page-title">{title}</h1>
        <p className="page-lede">{mode === "signin" && nextPath.startsWith("/post") ? "Then post your problem." : lede}</p>

        {error && <p className="form-error" role="alert">{error}</p>}
        {mode !== "reset" && (
          <>
            <button type="button" className="google-btn" onClick={handleGoogle}>
              <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
                <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z"/>
                <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"/>
                <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 6.29C4.672 4.163 6.656 3.58 9 3.58z"/>
              </svg>
              Continue with Google
            </button>
            <div className="login-divider">or use your email</div>
          </>
        )}

        <form className="login-form" onSubmit={handleSubmit}>
          {sentTo && (
            <p className="login-sent" role="status">
              If {sentTo} has an account, a reset link is on its way. Check your spam folder too.
            </p>
          )}

          {mode === "signup" && (
            <div className="form-field">
              <label className="form-label" htmlFor="login-name">Your name</label>
              <input id="login-name" className="form-input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} autoComplete="name" maxLength={60} required />
            </div>
          )}
          <div className="form-field">
            <label className="form-label" htmlFor="login-email">Email</label>
            <input id="login-email" className="form-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
          </div>
          {mode !== "reset" && (
            <div className="form-field">
              <div className="login-label-row">
                <label className="form-label" htmlFor="login-password">Password</label>
                {mode === "signin" && <button type="button" className="text-btn" onClick={() => switchMode("reset")}>Forgot password?</button>}
              </div>
              <div className="login-password">
              <input
                id="login-password"
                className="form-input"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                minLength={mode === "signup" ? 6 : undefined}
                aria-describedby={mode === "signup" ? "login-password-hint" : undefined}
                required
              />
              <button type="button" className="text-btn" aria-pressed={showPassword} aria-label="Show password" onClick={() => setShowPassword((v) => !v)}>{showPassword ? "Hide" : "Show"}</button>
              </div>
              {mode === "signup" && <span id="login-password-hint" className="form-hint">At least 6 characters.</span>}
            </div>
          )}
          <Button type="submit" fullWidth size="lg" loading={loading}>{submit}</Button>
        </form>

        <p className="login-switch">
          {mode === "signin" && <>New here? <button type="button" className="text-btn" onClick={() => switchMode("signup")}>Create an account</button></>}
          {mode === "signup" && <>Have an account? <button type="button" className="text-btn" onClick={() => switchMode("signin")}>Sign in</button></>}
          {mode === "reset" && <button type="button" className="text-btn" onClick={() => switchMode("signin")}>Back to sign in</button>}
        </p>
        {mode === "signup" && (
          <p className="login-terms">
            By creating an account you agree to the <Link to="/terms">terms</Link> and <Link to="/privacy">privacy policy</Link>.
          </p>
        )}
      </div>
      <TopProblems />
    </div>
  );
}
