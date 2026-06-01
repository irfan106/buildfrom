import "./SettingsPage.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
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

const TABS: { id: Tab; label: string }[] = [
  { id: "account",       label: "Account" },
  { id: "notifications", label: "Notifications" },
  { id: "privacy",       label: "Privacy" },
  { id: "danger",        label: "Danger zone" },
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
  const [tab, setTab] = useState<Tab>("account");
  const { data, loading, refetch } = useQuery<MeData>(GET_ME);
  const me = data?.me ?? null;

  return (
    <>
      <Navbar />
      <div className="page-shell settings-shell">
        <div className="settings-header">
          <span className="section-pill">Account</span>
          <h1 className="settings-heading">Settings</h1>
        </div>

        <div className="settings-layout">
          <nav className="settings-sidebar" aria-label="Settings sections">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`settings-nav-btn${tab === t.id ? " is-active" : ""}${t.id === "danger" ? " settings-nav-btn--danger" : ""}`}
                onClick={() => setTab(t.id)}
              >
                {t.label}
              </button>
            ))}
          </nav>

          <div className="settings-content">
            {loading && <div className="settings-loading"><div className="settings-skeleton" /><div className="settings-skeleton" /><div className="settings-skeleton" /></div>}
            {!loading && tab === "account"       && <AccountSection me={me} refetch={refetch} />}
            {!loading && tab === "notifications" && <NotificationsSection me={me} />}
            {!loading && tab === "privacy"       && <PrivacySection me={me} />}
            {!loading && tab === "danger"        && <DangerSection />}
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}

/* ── Account ── */
function AccountSection({ me, refetch }: { me: MeData["me"]; refetch: () => void }) {
  const { showToast } = useToast();
  const [displayName, setDisplayName] = useState(me?.displayName ?? "");
  const [updateProfile, { loading }] = useMutation(UPDATE_USER_PROFILE, {
    onCompleted: () => { refetch(); showToast("Display name saved.", "success"); },
    onError: (e) => showToast(e.message, "error"),
  });

  return (
    <div className="settings-section">
      <h2 className="settings-section-title">Account</h2>
      <p className="settings-section-sub">Manage your name and email address.</p>

      <div className="settings-field-group">
        <div className="settings-field">
          <label className="settings-label" htmlFor="settings-email">Email</label>
          <input
            id="settings-email"
            className="settings-input settings-input--readonly"
            type="email"
            value={me?.email ?? ""}
            readOnly
          />
          <span className="settings-hint">Email is managed through your login provider and cannot be changed here.</span>
        </div>

        <div className="settings-field">
          <label className="settings-label" htmlFor="settings-displayname">Display name</label>
          <input
            id="settings-displayname"
            className="settings-input"
            type="text"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            maxLength={60}
            placeholder="Your name"
          />
        </div>

        <Button
          variant="contained"
          size="md"
          onClick={() => updateProfile({ variables: { displayName } })}
          disabled={loading || displayName.trim() === "" || displayName === me?.displayName}
        >
          {loading ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </div>
  );
}

/* ── Notifications ── */
const NOTIF_LABELS: { key: keyof NotifPrefs; label: string; desc: string }[] = [
  { key: "comments",       label: "Comments on my problems",    desc: "When someone comments on a problem you posted." },
  { key: "replies",        label: "Replies to my comments",     desc: "When someone replies to a comment you wrote." },
  { key: "joinRequests",   label: "Join requests",              desc: "When someone requests to join one of your projects." },
  { key: "joinAccepted",   label: "Join request accepted",      desc: "When a project owner accepts your join request." },
  { key: "ideaVotes",      label: "Votes on my ideas",          desc: "When someone upvotes an idea you posted." },
  { key: "projectFollowed",label: "New project followers",      desc: "When someone starts following one of your projects." },
  { key: "waitlistJoined", label: "Waitlist joins",             desc: "When someone joins the waitlist for your project." },
  { key: "payIntents",     label: "Payment intent signals",     desc: "When someone signals willingness to pay for your project." },
  { key: "weeklyDigest",   label: "Weekly digest email",        desc: "A Monday email with trending problems and updates from projects you follow." },
];

function NotificationsSection({ me }: { me: MeData["me"] }) {
  const { showToast } = useToast();
  const [prefs, setPrefs] = useState<NotifPrefs>(
    me?.notificationPrefs ?? {
      comments: true, replies: true, joinRequests: true, joinAccepted: true,
      ideaVotes: true, projectFollowed: true, waitlistJoined: true, payIntents: true,
      weeklyDigest: true,
    }
  );
  const [updatePrefs] = useMutation(UPDATE_NOTIFICATION_PREFS, {
    onError: (e) => showToast(e.message, "error"),
  });

  function toggle(key: keyof NotifPrefs) {
    const next = { ...prefs, [key]: !prefs[key] };
    setPrefs(next);
    updatePrefs({ variables: { input: next } });
  }

  return (
    <div className="settings-section">
      <h2 className="settings-section-title">Notification preferences</h2>
      <p className="settings-section-sub">Choose which events send you a notification.</p>

      <ul className="settings-toggle-list">
        {NOTIF_LABELS.map(({ key, label, desc }) => (
          <li key={key} className="settings-toggle-item">
            <div className="settings-toggle-text">
              <span className="settings-toggle-label">{label}</span>
              <span className="settings-toggle-desc">{desc}</span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={prefs[key]}
              className={`settings-toggle${prefs[key] ? " settings-toggle--on" : ""}`}
              onClick={() => toggle(key)}
              aria-label={label}
            >
              <span className="settings-toggle-thumb" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Privacy ── */
function PrivacySection({ me }: { me: MeData["me"] }) {
  const { showToast } = useToast();
  const [visibility, setVisibility] = useState(me?.profileVisibility ?? "PUBLIC");
  const [updatePrivacy, { loading }] = useMutation(UPDATE_PRIVACY_SETTINGS, {
    onCompleted: () => showToast("Privacy settings saved.", "success"),
    onError: (e) => showToast(e.message, "error"),
  });

  return (
    <div className="settings-section">
      <h2 className="settings-section-title">Privacy</h2>
      <p className="settings-section-sub">Control who can see your profile.</p>

      <div className="settings-field-group">
        <div className="settings-field">
          <label className="settings-label" htmlFor="settings-visibility">Profile visibility</label>
          <select
            id="settings-visibility"
            className="settings-select"
            value={visibility}
            onChange={(e) => setVisibility(e.target.value)}
          >
            <option value="PUBLIC">Public — anyone can view your profile</option>
            <option value="BUILDERS_ONLY">Builders only — only registered builders can see your profile</option>
            <option value="PRIVATE">Private — your profile is hidden from others</option>
          </select>
          <span className="settings-hint">Your problems and projects remain publicly visible regardless of this setting.</span>
        </div>

        <Button
          variant="contained"
          size="md"
          onClick={() => updatePrivacy({ variables: { profileVisibility: visibility } })}
          disabled={loading || visibility === me?.profileVisibility}
        >
          {loading ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </div>
  );
}

/* ── Danger Zone ── */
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

  return (
    <div className="settings-section">
      <h2 className="settings-section-title settings-section-title--danger">Danger zone</h2>
      <p className="settings-section-sub">Irreversible actions. Proceed carefully.</p>

      <div className="settings-danger-card">
        <div>
          <span className="settings-danger-title">Delete account</span>
          <p className="settings-danger-desc">
            Permanently deletes your BuildFrom account. Your problems, ideas, and
            project contributions will no longer be associated with your profile.
          </p>
        </div>
        <Button variant="outlined" size="sm" onClick={() => setModalOpen(true)}>
          Delete account
        </Button>
      </div>

      {modalOpen && (
        <div className="settings-modal-backdrop" onClick={() => setModalOpen(false)}>
          <div className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title" onClick={(e) => e.stopPropagation()}>
            <h3 id="delete-modal-title" className="settings-modal-title">Delete your account?</h3>
            <p className="settings-modal-body">
              This action is permanent and cannot be undone. Your account and profile
              data will be removed from BuildFrom.
            </p>
            <p className="settings-modal-body">
              Type <strong>DELETE</strong> to confirm:
            </p>
            <input
              className="settings-input"
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="DELETE"
              autoFocus
            />
            <div className="settings-modal-actions">
              <Button variant="outlined" size="sm" onClick={() => { setModalOpen(false); setConfirmText(""); }}>
                Cancel
              </Button>
              <button
                type="button"
                className="settings-delete-btn"
                disabled={confirmText !== "DELETE" || loading}
                onClick={() => deleteAccount()}
              >
                {loading ? "Deleting…" : "Delete permanently"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
