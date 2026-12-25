import "./ContactPage.css";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useMutation } from "@apollo/client/react";
import { Button } from "../components/Button";
import { Choices } from "../components/Choices";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { useAuth } from "../context/AuthContext";
import { SUBMIT_CONTACT_MESSAGE, SUBMIT_FEEDBACK } from "../graphql/mutations";
import { usePageTitle } from "../hooks/usePageTitle";

const FEEDBACK_TYPES = [
  { value: "feature", label: "Feature request", hint: "What would it let you do that you cannot do now?" },
  { value: "bug", label: "Bug", hint: "What did you do, what did you expect, and what happened?" },
  { value: "ui", label: "Hard to use", hint: "Which page, and where did you get stuck?" },
  { value: "conflict", label: "Wrong content", hint: "Where did you see it, and what is wrong with it?" },
  { value: "perf", label: "Slow", hint: "Which page is slow, and on what device?" },
  { value: "other", label: "Something else", hint: "" },
];

const TOPICS = [
  { value: "feedback", label: "Product feedback" },
  { value: "bug", label: "Bug report" },
  { value: "partnership", label: "Partnership" },
  { value: "press", label: "Press" },
  { value: "other", label: "Something else" },
];

const FAILED = "The message was not sent. Check your connection and try again.";

const EMAILS = [
  { address: "hello@buildfrom.io", about: "Anything else" },
  { address: "security@buildfrom.io", about: "You found a security problem" },
  { address: "privacy@buildfrom.io", about: "Your data, or a legal question" },
];

const ANSWERS = [
  { to: "/about", label: "How BuildFrom works", about: "Votes, ideas and the validation score" },
  { to: "/content-guidelines", label: "What you can post", about: "And what gets taken down" },
  { to: "/data-rights", label: "Your data", about: "What you can ask us to do with it" },
];

export function ContactPage() {
  usePageTitle("Contact");
  const [params, setParams] = useSearchParams();
  const feedback = params.get("about") === "feedback";

  return (
    <>
      <Navbar />
      <div className="page-shell contact">
        <h1 className="page-title page-title--large">Contact us</h1>
        <p className="page-lede">Ask a question, or tell us what is broken.</p>
        <div className="list-bar">
          <div className="tabs" role="group" aria-label="Kind of message">
            <button type="button" className="tab" aria-pressed={!feedback} onClick={() => setParams({}, { replace: true })}>Ask a question</button>
            <button type="button" className="tab" aria-pressed={feedback} onClick={() => setParams({ about: "feedback" }, { replace: true })}>Give feedback</button>
          </div>
        </div>
        <div className="form-with-aside">
          {feedback ? <FeedbackForm /> : <ContactForm />}
          <aside className="form-aside">
            <section>
              <h2>Email us instead</h2>
              <div className="contact-links">
                {EMAILS.map((e) => <a key={e.address} href={`mailto:${e.address}`}><b>{e.address}</b><span>{e.about}</span></a>)}
              </div>
            </section>
            <section>
              <h2>May already be answered</h2>
              <div className="contact-links">
                {ANSWERS.map((a) => <Link key={a.to} to={a.to}><b>{a.label}</b><span>{a.about}</span></Link>)}
              </div>
            </section>
          </aside>
        </div>
      </div>
      <Footer />
    </>
  );
}

/** Takes the place of a form once it is sent. */
function Sent({ title, text, onAgain }: { title: string; text: string; onAgain: () => void }) {
  return (
    <div className="contact-sent" role="status">
      <h2>{title}</h2>
      <p>{text}</p>
      <Button variant="outlined" onClick={onAgain}>Write another</Button>
    </div>
  );
}

function ContactForm() {
  const { currentUser } = useAuth();
  const [form, setForm] = useState({ name: currentUser?.displayName ?? "", email: currentUser?.email ?? "", subject: "", message: "" });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [submit, { loading }] = useMutation(SUBMIT_CONTACT_MESSAGE);

  function change(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const input = { name: form.name.trim(), email: form.email.trim(), subject: form.subject || undefined, message: form.message.trim() };
    if (!input.name || !input.email || !input.message) { setError("Fill in your name, email and message."); return; }
    try {
      await submit({ variables: { input } });
      setSent(true);
    } catch {
      setError(FAILED);
    }
  }

  if (sent) {
    return <Sent title="Message sent" text={`We will reply to ${form.email}.`} onAgain={() => { setForm((f) => ({ ...f, subject: "", message: "" })); setSent(false); }} />;
  }

  return (
    <form className="contact-form panel" onSubmit={handleSubmit} noValidate>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="contact-row">
        <div className="form-field">
          <label className="form-label" htmlFor="c-name">Name</label>
          <input id="c-name" className="form-input" name="name" value={form.name} onChange={change} autoComplete="name" required />
        </div>
        <div className="form-field">
          <label className="form-label" htmlFor="c-email">Email</label>
          <input id="c-email" className="form-input" type="email" name="email" value={form.email} onChange={change} autoComplete="email" required />
        </div>
      </div>
      <Choices label="Topic" hint="Optional" options={TOPICS} selected={[form.subject]} onToggle={(subject) => setForm((f) => ({ ...f, subject: f.subject === subject ? "" : subject }))} />
      <div className="form-field">
        <label className="form-label" htmlFor="c-message">Message</label>
        <textarea id="c-message" className="form-textarea" name="message" value={form.message} onChange={change} rows={7} required />
      </div>
      <div><Button type="submit" loading={loading}>Send message</Button></div>
    </form>
  );
}

function FeedbackForm() {
  const [form, setForm] = useState({ type: "", title: "", message: "" });
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [submit, { loading }] = useMutation(SUBMIT_FEEDBACK);
  const hint = FEEDBACK_TYPES.find((t) => t.value === form.type)?.hint;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.type) { setError("Pick what kind of feedback this is."); return; }
    if (!form.message.trim()) { setError("Add some details so we can act on it."); return; }
    try {
      await submit({ variables: { input: { type: form.type, title: form.title || undefined, message: form.message.trim() } } });
      setSent(true);
    } catch {
      setError(FAILED);
    }
  }

  if (sent) {
    return <Sent title="Feedback sent" text="Thank you for taking the time." onAgain={() => { setForm({ type: "", title: "", message: "" }); setSent(false); }} />;
  }

  return (
    <form className="contact-form panel" onSubmit={handleSubmit} noValidate>
      {error && <p className="form-error" role="alert">{error}</p>}
      <Choices label="What is it about?" options={FEEDBACK_TYPES} selected={[form.type]} onToggle={(type) => setForm((f) => ({ ...f, type }))} />
      <div className="form-field">
        <label className="form-label" htmlFor="fb-title">Short title <span className="form-label-hint">Optional</span></label>
        <input id="fb-title" className="form-input" value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} />
      </div>
      <div className="form-field">
        <label className="form-label" htmlFor="fb-msg">Details</label>
        {hint && <span className="form-hint" id="fb-hint">{hint}</span>}
        <textarea id="fb-msg" className="form-textarea" value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} rows={7} aria-describedby={hint ? "fb-hint" : undefined} required />
      </div>
      <div><Button type="submit" loading={loading}>Send feedback</Button></div>
    </form>
  );
}
