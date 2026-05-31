import "./ContactPage.css";
import { useState } from "react";
import { Button } from "../components/Button";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";

type FormState = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

export function ContactPage() {
  const [form, setForm] = useState<FormState>({ name: "", email: "", subject: "", message: "" });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill in all required fields.");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSent(true);
    }, 900);
  }

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="contact-layout">
          <div className="contact-header">
            <span className="section-pill">Contact</span>
            <h2>Get in touch</h2>
            <p>
              Have a question, feedback, or want to collaborate? We'd love to hear from you.
            </p>
          </div>

          {sent ? (
            <div className="contact-success">
              <span className="contact-success-icon">🎉</span>
              <h3>Message received!</h3>
              <p>We'll get back to you as soon as possible — usually within a day or two.</p>
            </div>
          ) : (
            <form className="contact-form" onSubmit={handleSubmit} noValidate>
              {error && <p className="error-msg" role="alert">{error}</p>}

              <div className="contact-form-row">
                <div className="form-field">
                  <label className="form-label" htmlFor="contact-name">
                    Name <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-name"
                    className="form-input"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    aria-required="true"
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="contact-email">
                    Email <span aria-hidden="true">*</span>
                  </label>
                  <input
                    id="contact-email"
                    className="form-input"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    aria-required="true"
                  />
                </div>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="contact-subject">Subject</label>
                <select
                  id="contact-subject"
                  className="form-input"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                >
                  <option value="">Select a topic…</option>
                  <option value="feedback">Product feedback</option>
                  <option value="bug">Bug report</option>
                  <option value="partnership">Partnership</option>
                  <option value="press">Press & media</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="contact-message">
                  Message <span aria-hidden="true">*</span>
                </label>
                <textarea
                  id="contact-message"
                  className="form-input"
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tell us what's on your mind…"
                  rows={5}
                  aria-required="true"
                />
              </div>

              <Button
                type="submit"
                fullWidth
                loading={loading}
                disabled={loading}
              >
                {loading ? "Sending…" : "Send message"}
              </Button>
            </form>
          )}

          <div className="contact-alt">
            <p>
              Prefer email?{" "}
              <a href="mailto:hello@buildfrom.io">hello@buildfrom.io</a>
            </p>
          </div>
        </div>
      </div>
      <Footer />
    </>
  );
}
