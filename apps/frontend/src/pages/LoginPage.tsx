import "./LoginPage.css";
import { useState } from "react";
import { useNavigate, useSearchParams, Link } from "react-router-dom";
import { Button } from "../components/Button";
import { useAuth } from "../context/AuthContext";

const FIREBASE_ERRORS: Record<string, string> = {
  "auth/user-not-found":      "No account found with this email.",
  "auth/wrong-password":      "Incorrect password.",
  "auth/invalid-credential":  "Invalid email or password.",
  "auth/email-already-in-use":"An account with this email already exists.",
  "auth/weak-password":       "Password must be at least 6 characters.",
  "auth/invalid-email":       "Invalid email address.",
  "auth/popup-closed-by-user":"Sign-in popup was closed.",
};

const NEXT_LABELS: Record<string, string> = {
  "/me/waitlists":  "My Waitlists",
  "/me/following":  "My Following",
  "/me/requests":   "My Join Requests",
  "/me/builder":    "Builder Profile",
  "/me/profile":    "My Profile",
  "/feed/activity": "Activity Feed",
  "/post":          "Post a Problem",
  "/discover":      "Discover",
};

function nextLabel(path: string): string | null {
  if (!path || path === "/feed") return null;
  return NEXT_LABELS[path] ?? null;
}

export function LoginPage() {
  const { signIn, signUp, signInWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const nextPath = searchParams.get("next") ?? "/feed";
  const contextLabel = nextLabel(nextPath);

  const [tab, setTab] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (tab === "signin") {
        await signIn(email, password);
        navigate(nextPath, { replace: true });
      } else {
        if (!displayName.trim()) { setError("Display name is required"); setLoading(false); return; }
        await signUp(email, password, displayName.trim());
        navigate("/welcome", { replace: true });
      }
    } catch (err: unknown) {
      const code = (err as { code?: string }).code ?? "";
      setError(FIREBASE_ERRORS[code] ?? "Something went wrong. Please try again.");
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
      const code = (err as { code?: string }).code ?? "";
      setError(FIREBASE_ERRORS[code] ?? "Google sign-in failed.");
    }
  }

  return (
    <div className="login-wrap">
        <div className="login-split">

          {/* Brand panel */}
          <div className="login-brand">
            <div className="login-brand-mark">
              <span className="login-brand-mark-dot" />
              <span className="login-brand-mark-name">BuildFrom</span>
            </div>

            <h2 className="login-brand-headline">
              Where problems<br />become products
            </h2>
            <p className="login-brand-sub">
              The platform for builders who want to ship real solutions to real problems — together.
            </p>

            <div className="login-brand-features">
              {[
                "Post problems and find co-builders",
                "Follow projects from idea to launch",
                "Join teams working on things that matter",
              ].map((text) => (
                <div key={text} className="login-brand-feature">
                  <span className="login-brand-feature-check">
                    <svg width="8" height="8" viewBox="0 0 8 8" fill="none" aria-hidden="true">
                      <path d="M1.5 4L3 5.5L6.5 2.5" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </span>
                  <span className="login-brand-feature-text">{text}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Form panel */}
          <div className="login-form-panel">
            <div className="login-form-inner">

              <Link to="/" className="login-back-link">
                ← BuildFrom
              </Link>

              <div>
                <h1 className="login-form-heading">
                  {tab === "signin" ? "Welcome back" : "Create account"}
                </h1>
                <p className="login-form-sub">
                  {tab === "signin"
                    ? "Sign in to your BuildFrom account"
                    : "Start building with the community"}
                </p>
              </div>

              {contextLabel && (
                <div className="login-context-note">
                  <svg className="login-context-note-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 3a.75.75 0 110 1.5A.75.75 0 018 4zm1 7H7V7h2v4z" fill="currentColor"/>
                  </svg>
                  Sign in to continue to {contextLabel}
                </div>
              )}

              {/* Tabs */}
              <div className="login-tabs" role="tablist">
                <button
                  role="tab"
                  aria-selected={tab === "signin"}
                  className={`login-tab${tab === "signin" ? " login-tab--active" : ""}`}
                  onClick={() => { setTab("signin"); setError(""); }}
                >
                  Sign in
                </button>
                <button
                  role="tab"
                  aria-selected={tab === "signup"}
                  className={`login-tab${tab === "signup" ? " login-tab--active" : ""}`}
                  onClick={() => { setTab("signup"); setError(""); }}
                >
                  Sign up
                </button>
              </div>

              <form onSubmit={handleSubmit}>
                <div className="login-fields">
                  {error && <div className="login-error">{error}</div>}

                  {tab === "signup" && (
                    <div className="form-field">
                      <label className="form-label">Display name</label>
                      <input
                        className="form-input"
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        placeholder="Your name"
                        autoComplete="name"
                      />
                    </div>
                  )}

                  <div className="form-field">
                    <label className="form-label">Email</label>
                    <input
                      className="form-input"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      autoComplete="email"
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label">Password</label>
                    <input
                      className="form-input"
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      autoComplete={tab === "signin" ? "current-password" : "new-password"}
                    />
                  </div>

                  <Button type="submit" fullWidth size="lg" loading={loading}>
                    {tab === "signin" ? "Sign in" : "Create account"}
                  </Button>
                </div>
              </form>

              <div className="login-divider">or</div>

              <button type="button" className="google-btn" onClick={handleGoogle}>
                <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
                  <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z"/>
                  <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 009 18z"/>
                  <path fill="#FBBC05" d="M3.964 10.71A5.41 5.41 0 013.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 000 9c0 1.452.348 2.827.957 4.042l3.007-2.332z"/>
                  <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 00.957 4.958L3.964 6.29C4.672 4.163 6.656 3.58 9 3.58z"/>
                </svg>
                Continue with Google
              </button>

              <p className="login-footer-note">
                By signing up you agree to our terms of service and privacy policy.
              </p>
            </div>
          </div>

        </div>
    </div>
  );
}
