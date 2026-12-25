import "./SettingsPage.css";
import { useState, type ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import { Modal } from "../components/Modal";
import { usePageTitle } from "../hooks/usePageTitle";
import { Navbar } from "../components/Navbar";
import { Avatar } from "../components/Avatar";
import { EmptyState } from "../components/EmptyState";
import { Footer } from "../components/Footer";
import { Button } from "../components/Button";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { GET_ME } from "../graphql/queries";
import {
  UPDATE_USER_PROFILE,
  UPDATE_NOTIFICATION_PREFS,
  UPDATE_PRIVACY_SETTINGS,
  DELETE_MY_ACCOUNT,
} from "../graphql/mutations";

type Tab = "account" | "notifications" | "privacy" | "danger";

const VISIBILITY_OPTIONS = [
  { value: "PUBLIC", label: "Public", hint: "Anyone can open your profile." },
  { value: "BUILDERS_ONLY", label: "Builders only", hint: "Only people with a builder profile can open it or find you in the builders list." },
  { value: "PRIVATE", label: "Private", hint: "Nobody else can open it, and you leave the builders list." },
];

const TABS: { id: Tab; label: string }[] = [
  { id: "account",       label: "Account" },
  { id: "notifications", label: "Notifications" },
  { id: "privacy",       label: "Privacy" },
  { id: "danger",        label: "Delete account" },
];

type NotifPrefs = {
  comments: boolean;
  replies: boolean;
  joinRequests: boolean;
  joinAccepted: boolean;
  ideaVotes: boolean;
  projectFollowed: boolean;
  waitlistJoined: boolean;
  payIntents: boolean;
  weeklyDigest: boolean;
};

type Me = NonNullable<MeData["me"]>;

type MeData = {
  me: {
    id: string;
    displayName: string;
    email: string;
    profileVisibility: string;
    notificationPrefs: NotifPrefs;
  } | null;
};

export function SettingsPage() {
  usePageTitle("Settings");
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((t) => t.id === params.get("tab"))?.id ?? "account";
  const { data, loading, refetch } = useQuery<MeData>(GET_ME);
  const me = data?.me ?? null;

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <header className="page-head"><h1 className="page-title page-title--large">Settings</h1></header>
        <div className="settings">
          <nav className="settings-nav" aria-label="Settings sections">
            {TABS.map((t) => (
              <button key={t.id} type="button" aria-current={tab === t.id ? "true" : undefined} onClick={() => setParams(t.id === "account" ? {} : { tab: t.id }, { replace: true })}>
                {t.label}
              </button>
            ))}
          </nav>
          {loading && !me ? (
            <div className="skel-stack" role="status" aria-label="Loading settings">
              <div className="skeleton skel-line skel-line--lg skel-line--w-30" />
              <div className="skeleton skel-line skel-line--w-75" />
              <div className="skeleton skel-line skel-line--w-60" />
            </div>
          ) : !me ? (
            <EmptyState title="Your settings did not load" description="Check your connection, then try again." action={{ label: "Try again", onClick: () => { refetch(); } }} />
          ) : (
            <>
              {tab === "account" && <AccountSection me={me} refetch={refetch} />}
              {tab === "notifications" && <NotificationsSection me={me} />}
              {tab === "privacy" && <PrivacySection me={me} />}
              {tab === "danger" && <DangerSection />}
            </>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}

/** One setting: what it is on the left, the control for it on the right. */
function Row({ label, htmlFor, hint, children }: { label: string; htmlFor?: string; hint?: string; children: ReactNode }) {
  return (
    <div className="settings-row">
      <div>
        {htmlFor ? <label htmlFor={htmlFor}>{label}</label> : <h3>{label}</h3>}
        {hint && <p>{hint}</p>}
      </div>
      <div className="settings-control">{children}</div>
    </div>
  );
}

/* ── Account ── */
function AccountSection({ me, refetch }: { me: Me; refetch: () => void }) {
  const { currentUser, resetPassword, signOut } = useAuth();
  const { showToast } = useToast();
  const [displayName, setDisplayName] = useState(me.displayName);
  const [sending, setSending] = useState(false);
  const [updateProfile, { loading }] = useMutation(UPDATE_USER_PROFILE, {
    onCompleted: () => { refetch(); showToast("Name saved.", "success"); },
    onError: (e) => showToast(e.message, "error"),
  });
  const name = displayName.trim();
  // People who sign in with Google have no password here.
  const hasPassword = currentUser?.providerData.some((p) => p.providerId === "password");

  async function sendReset() {
    setSending(true);
    try {
      await resetPassword(me.email);
      showToast(`Link sent to ${me.email}.`, "success");
    } catch {
      showToast("The link was not sent. Wait a minute, then try again.", "error");
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="settings-section">
      <h2>Account</h2>
      <Row label="Name" htmlFor="settings-name" hint="Shown with everything you post. Your initials and color come from it.">
        <form className="settings-name" onSubmit={(e) => { e.preventDefault(); updateProfile({ variables: { displayName: name } }); }}>
          <Avatar name={name || "?"} size="lg" />
          <input id="settings-name" className="form-input" value={displayName} onChange={(e) => setDisplayName(e.target.value)} maxLength={60} autoComplete="name" />
          <Button type="submit" loading={loading} disabled={!name || name === me.displayName}>Save</Button>
        </form>
      </Row>
      <Row label="Email" hint="You sign in with it. Nobody else sees it, except builders whose waitlist you join.">
        <p className="settings-value">{me.email}</p>
      </Row>
      <Row label="Password" hint={hasPassword ? "We email you a link to choose a new one." : "You sign in with Google, so there is no password to change here."}>
        {hasPassword && <Button variant="outlined" onClick={sendReset} loading={sending}>Email me a link</Button>}
      </Row>
      <Row label="What people see" hint="Your bio, links, skills and the time you have.">
        <Button variant="outlined" to={`/profile/${me.id}`}>Your profile</Button>
        <Button variant="outlined" to="/me/builder">Builder profile</Button>
      </Row>
      <Row label="Sign out" hint="On this browser only.">
        <Button variant="outlined" onClick={async () => { await signOut(); showToast("Signed out.", "info"); }}>Sign out</Button>
      </Row>
    </div>
  );
}

/* ── Notifications ── */
const NOTIFICATIONS: { title: string; items: { key: keyof NotifPrefs; label: string; desc: string }[] }[] = [
  {
    title: "Problems and ideas",
    items: [
      { key: "comments", label: "Comments", desc: "Somebody comments on a problem you posted." },
      { key: "replies", label: "Replies", desc: "Somebody replies to your comment." },
      { key: "ideaVotes", label: "Votes on your ideas", desc: "Somebody votes for an idea you posted." },
    ],
  },
  {
    title: "Your projects",
    items: [
      { key: "joinRequests", label: "Join requests", desc: "Somebody asks to work on your project." },
      { key: "joinAccepted", label: "Answers to your requests", desc: "A builder accepts or declines you." },
      { key: "waitlistJoined", label: "Waitlist", desc: "Somebody joins the waitlist for your project." },
      { key: "payIntents", label: "Would pay", desc: "Somebody says they would pay for your project." },
      { key: "projectFollowed", label: "Followers", desc: "Somebody starts following your project." },
    ],
  },
  {
    title: "By email",
    items: [{ key: "weeklyDigest", label: "Weekly digest", desc: "Trending problems and news from projects you follow, on Mondays." }],
  },
];

function NotificationsSection({ me }: { me: Me }) {
  const { showToast } = useToast();
  const [prefs, setPrefs] = useState<NotifPrefs>(me.notificationPrefs);
  const [updatePrefs] = useMutation(UPDATE_NOTIFICATION_PREFS);

  async function toggle(key: keyof NotifPrefs) {
    const value = !prefs[key];
    setPrefs((p) => ({ ...p, [key]: value }));
    try {
      await updatePrefs({ variables: { input: { [key]: value } } });
    } catch {
      setPrefs((p) => ({ ...p, [key]: !value }));
      showToast("Not saved. Check your connection, then try again.", "error");
    }
  }

  return (
    <div className="settings-section">
      <h2>Notifications</h2>
      <p>Changes save as soon as you make them. Mentions, new ideas and votes on your problems, a picked idea and news from projects you follow always reach you.</p>
      {NOTIFICATIONS.map((group) => (
        <section key={group.title} className="settings-toggles">
          <h3>{group.title}</h3>
          <ul>
            {group.items.map(({ key, label, desc }) => (
              <li key={key}>
                <div>
                  <span className="settings-toggle-label">{label}</span>
                  <span className="settings-toggle-desc">{desc}</span>
                </div>
                <button type="button" role="switch" aria-checked={prefs[key]} className="settings-toggle" onClick={() => toggle(key)} aria-label={label}><span /></button>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

/* ── Privacy ── */
function PrivacySection({ me }: { me: Me }) {
  const { showToast } = useToast();
  const [visibility, setVisibility] = useState(me.profileVisibility);
  const [updatePrivacy, { loading }] = useMutation(UPDATE_PRIVACY_SETTINGS, {
    onCompleted: () => showToast("Privacy saved.", "success"),
    onError: (e) => showToast(e.message, "error"),
  });

  return (
    <div className="settings-section">
      <h2>Privacy</h2>
      <p>Your name, problems and projects stay public whatever you pick.</p>
      <fieldset className="settings-choices">
        <legend>Who can open your profile</legend>
        {VISIBILITY_OPTIONS.map((o) => (
          <label key={o.value}>
            <input type="radio" name="visibility" value={o.value} checked={visibility === o.value} onChange={() => setVisibility(o.value)} />
            <span><strong>{o.label}</strong>{o.hint}</span>
          </label>
        ))}
      </fieldset>
      <Button onClick={() => updatePrivacy({ variables: { profileVisibility: visibility } })} loading={loading} disabled={visibility === me.profileVisibility}>Save privacy</Button>
    </div>
  );
}

/* ── Delete account ── */
function DangerSection() {
  const { signOut } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleteAccount, { loading }] = useMutation(DELETE_MY_ACCOUNT, {
    onCompleted: () => {
      showToast("Account deleted. Goodbye.", "success");
      signOut();
      navigate("/");
    },
    onError: (e) => showToast(e.message, "error"),
  });

  function close() {
    setModalOpen(false);
    setConfirmText("");
  }

  return (
    <div className="settings-section">
      <h2>Delete account</h2>
      <p>
        Your account and profile are removed for good. Problems, ideas and project work you posted stay up without your name.
      </p>
      <div className="page-actions">
        <Button variant="outlined" destructive onClick={() => setModalOpen(true)}>Delete account</Button>
      </div>

      {modalOpen && (
        <Modal title="Delete your account?" onClose={close}>
          <p>This cannot be undone.</p>
          <div className="form-field">
            <label className="form-label" htmlFor="delete-confirm">Type DELETE to confirm</label>
            <input id="delete-confirm" className="form-input" type="text" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} autoComplete="off" />
          </div>
          <div className="modal-actions">
            <Button variant="outlined" onClick={close}>Keep account</Button>
            <Button destructive disabled={confirmText !== "DELETE"} loading={loading} onClick={() => deleteAccount()}>Delete account</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}
