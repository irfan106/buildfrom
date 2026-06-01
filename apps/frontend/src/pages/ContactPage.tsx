import "./ContactPage.css";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation } from "@apollo/client/react";
import { Button } from "../components/Button";
import { Navbar } from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { SUBMIT_CONTACT_MESSAGE, SUBMIT_FEEDBACK } from "../graphql/mutations";

type Tab = "contact" | "feedback";
type ContactForm = { name: string; email: string; subject: string; message: string };
type FeedbackForm = { type: string; title: string; message: string };

const FEEDBACK_TYPES = [
  { id: "feature",  label: "Feature request", icon: "✦" },
  { id: "bug",      label: "Bug / issue",      icon: "⚠" },
  { id: "ui",       label: "UI problem",       icon: "◈" },
  { id: "conflict", label: "Content conflict", icon: "⇄" },
  { id: "perf",     label: "Performance",      icon: "⚡" },
  { id: "other",    label: "Other",            icon: "·" },
] as const;

export function ContactPage() {
  const { currentUser } = useAuth();
  const [tab, setTab] = useState<Tab>("contact");

  const [contact, setContact] = useState<ContactForm>({
    name: "",
    email: currentUser?.email ?? "",
    subject: "",
    message: "",
  });
  const [contactSent, setContactSent] = useState(false);
  const [contactError, setContactError] = useState("");

  const [feedback, setFeedback] = useState<FeedbackForm>({ type: "", title: "", message: "" });
  const [feedbackSent, setFeedbackSent] = useState(false);
  const [feedbackError, setFeedbackError] = useState("");

  const [submitContact, { loading: contactLoading }] = useMutation(SUBMIT_CONTACT_MESSAGE);
  const [submitFeedbackMutation, { loading: feedbackLoading }] = useMutation(SUBMIT_FEEDBACK);

  function handleContactChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setContact((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    setContactError("");
    if (!contact.name.trim() || !contact.email.trim() || !contact.message.trim()) {
      setContactError("Please fill in all required fields.");
      return;
    }
    try {
      await submitContact({ variables: { input: { name: contact.name.trim(), email: contact.email.trim(), subject: contact.subject || undefined, message: contact.message.trim() } } });
      setContactSent(true);
    } catch {
      setContactError("Something went wrong. Please try again.");
    }
  }

  async function handleFeedbackSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedbackError("");
    if (!feedback.type) { setFeedbackError("Please select a feedback type."); return; }
    if (!feedback.message.trim()) { setFeedbackError("Please describe the issue or request."); return; }
    try {
      await submitFeedbackMutation({ variables: { input: { type: feedback.type, title: feedback.title || undefined, message: feedback.message.trim() } } });
      setFeedbackSent(true);
    } catch {
      setFeedbackError("Something went wrong. Please try again.");
    }
  }

  return (
    <>
      <Navbar />
    <div className="contact-wrap">
      <div className="contact-split">

        {/* ── Left: brand panel ── */}
        <div className="contact-brand">
          <div className="contact-brand-mark">
            <span className="contact-brand-dot" />
            <span className="contact-brand-name">BuildFrom</span>
          </div>

          <h2 className="contact-brand-headline">
            We read every<br />message.
          </h2>
          <p className="contact-brand-sub">
            Questions, bug reports, or partnership ideas — send them our way.
            We're a small team and we respond personally.
          </p>

          <div className="contact-channels">
            <span className="contact-channels-label">Reach us directly</span>
            <ul className="contact-channel-list">
              <li>
                <span className="contact-channel-icon">✉</span>
                <div>
                  <span className="contact-channel-type">General</span>
                  <a href="mailto:hello@buildfrom.io">hello@buildfrom.io</a>
                </div>
              </li>
              <li>
                <span className="contact-channel-icon">🔒</span>
                <div>
                  <span className="contact-channel-type">Security</span>
                  <a href="mailto:security@buildfrom.io">security@buildfrom.io</a>
                </div>
              </li>
              <li>
                <span className="contact-channel-icon">⚖</span>
                <div>
                  <span className="contact-channel-type">Legal &amp; Privacy</span>
                  <a href="mailto:privacy@buildfrom.io">privacy@buildfrom.io</a>
                </div>
              </li>
            </ul>
            <p className="contact-reply-note">Typical reply: 1–2 business days.</p>
          </div>
        </div>

        {/* ── Right: form panel ── */}
        <div className="contact-form-panel">
          <div className="contact-form-inner">

            <div>
              <h1 className="contact-form-heading">Get in touch</h1>
              <p className="contact-form-sub">Choose a topic below and send us a message.</p>
            </div>

            {/* Tabs */}
            <div className="contact-tabs" role="tablist">
              <button
                role="tab"
                aria-selected={tab === "contact"}
                className={`contact-tab${tab === "contact" ? " contact-tab--active" : ""}`}
                onClick={() => { setTab("contact"); setContactError(""); }}
              >
                Contact us
              </button>
              <button
                role="tab"
                aria-selected={tab === "feedback"}
                className={`contact-tab${tab === "feedback" ? " contact-tab--active" : ""}`}
                onClick={() => { setTab("feedback"); setFeedbackError(""); }}
              >
                Site feedback
              </button>
            </div>

            {/* ── Contact form ── */}
            {tab === "contact" && (
              contactSent ? (
                <div className="contact-success">
                  <span className="contact-success-icon">✓</span>
                  <h3>Message sent!</h3>
                  <p>We'll get back to you at {contact.email}.</p>
                </div>
              ) : (
                <form className="contact-fields" onSubmit={handleContactSubmit} noValidate>
                  {contactError && <div className="contact-error" role="alert">{contactError}</div>}
                  <div className="contact-row">
                    <div className="form-field">
                      <label className="form-label" htmlFor="c-name">Name <span aria-hidden="true">*</span></label>
                      <input id="c-name" className="form-input" name="name" value={contact.name} onChange={handleContactChange} placeholder="Your name" />
                    </div>
                    <div className="form-field">
                      <label className="form-label" htmlFor="c-email">Email <span aria-hidden="true">*</span></label>
                      <input id="c-email" className="form-input" type="email" name="email" value={contact.email} onChange={handleContactChange} placeholder="you@example.com" />
                    </div>
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor="c-subject">Topic</label>
                    <select id="c-subject" className="form-input" name="subject" value={contact.subject} onChange={handleContactChange}>
                      <option value="">Select a topic…</option>
                      <option value="feedback">Product feedback</option>
                      <option value="bug">Bug report</option>
                      <option value="partnership">Partnership</option>
                      <option value="press">Press &amp; media</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="form-field">
                    <label className="form-label" htmlFor="c-message">Message <span aria-hidden="true">*</span></label>
                    <textarea id="c-message" className="form-input" name="message" value={contact.message} onChange={handleContactChange} placeholder="Tell us what's on your mind…" rows={5} />
                  </div>
                  <Button type="submit" fullWidth loading={contactLoading} disabled={contactLoading}>
                    {contactLoading ? "Sending…" : "Send message"}
                  </Button>
                </form>
              )
            )}

            {/* ── Feedback form ── */}
            {tab === "feedback" && (
              feedbackSent ? (
                <div className="contact-success">
                  <span className="contact-success-icon">🙏</span>
                  <h3>Feedback received!</h3>
                  <p>We read every submission and act on the good ones. Thank you.</p>
                </div>
              ) : (
                <form className="contact-fields" onSubmit={handleFeedbackSubmit} noValidate>
                  {feedbackError && <div className="contact-error" role="alert">{feedbackError}</div>}

                  <div className="form-field">
                    <label className="form-label">What kind of feedback?</label>
                    <div className="fb-type-grid" role="group" aria-label="Feedback type">
                      {FEEDBACK_TYPES.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          className={`fb-type-chip${feedback.type === t.id ? " fb-type-chip--on" : ""}`}
                          onClick={() => setFeedback((f) => ({ ...f, type: t.id }))}
                        >
                          <span className="fb-type-icon">{t.icon}</span>
                          <span>{t.label}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor="fb-title">Short title</label>
                    <input
                      id="fb-title"
                      className="form-input"
                      value={feedback.title}
                      onChange={(e) => setFeedback((f) => ({ ...f, title: e.target.value }))}
                      placeholder="One-line summary…"
                    />
                  </div>

                  <div className="form-field">
                    <label className="form-label" htmlFor="fb-msg">Details <span aria-hidden="true">*</span></label>
                    <textarea
                      id="fb-msg"
                      className="form-input"
                      value={feedback.message}
                      onChange={(e) => setFeedback((f) => ({ ...f, message: e.target.value }))}
                      placeholder={
                        feedback.type === "bug"      ? "Steps to reproduce, what you expected, what happened…" :
                        feedback.type === "feature"  ? "What problem would this solve? How should it work?" :
                        feedback.type === "conflict" ? "Where did you see it? What was inaccurate or conflicting?" :
                        "Describe the issue or suggestion in detail…"
                      }
                      rows={5}
                    />
                  </div>

                  <Button type="submit" fullWidth loading={feedbackLoading} disabled={feedbackLoading}>
                    {feedbackLoading ? "Sending…" : "Submit feedback"}
                  </Button>
                </form>
              )
            )}

          </div>
        </div>

      </div>
    </div>
    </>
  );
}
