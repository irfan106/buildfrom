import "./PostPage.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { useMutation } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";
import { POST_PROBLEM } from "../graphql/mutations";
import { useToast } from "../context/ToastContext";

const CATEGORIES = ["SaaS", "Validation", "Community", "Productivity", "Developer Tools", "Other"];

const FREQUENCY_OPTIONS = [
  { value: "DAILY", label: "Daily", sub: "Every day" },
  { value: "WEEKLY", label: "Weekly", sub: "A few times a week" },
  { value: "MONTHLY", label: "Monthly", sub: "A few times a month" },
  { value: "RARELY", label: "Rarely", sub: "Occasionally" },
];

const SEVERITY_OPTIONS = [
  { value: "LOW", label: "Low", sub: "Minor annoyance" },
  { value: "MEDIUM", label: "Medium", sub: "Slows me down" },
  { value: "HIGH", label: "High", sub: "Costs time / money" },
  { value: "BLOCKING", label: "Blocking", sub: "Can't proceed without fix" },
];

export function PostPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [audience, setAudience] = useState("");
  const [frequency, setFrequency] = useState("");
  const [severity, setSeverity] = useState("");
  const [workaround, setWorkaround] = useState("");
  const [tags, setTags] = useState("");
  const [error, setError] = useState("");
  const [postProblem, { loading }] = useMutation(POST_PROBLEM);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!title.trim()) { setError("Title is required"); return; }
    if (title.length > 100) { setError("Title must be 100 characters or less"); return; }
    if (!description.trim()) { setError("Description is required"); return; }

    try {
      const { data } = await postProblem({
        variables: {
          input: {
            title: title.trim(),
            description: description.trim(),
            category: category || undefined,
            tags: tags.split(",").map((t) => t.trim()).filter(Boolean),
            audience: audience.trim() || undefined,
            frequency: frequency || undefined,
            severity: severity || undefined,
            workaround: workaround.trim() || undefined,
          },
        },
      });
      showToast("Problem posted!", "success");
      navigate(`/problems/${(data as { postProblem: { id: string } }).postProblem.id}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to post problem";
      setError(msg);
      showToast(msg, "error");
    }
  }

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="post-layout">

          {/* Form */}
          <div className="post-form-card">
            <div className="post-form-header">
              <span className="section-pill">New problem</span>
              <h1 className="post-form-title">Share a real problem</h1>
              <p className="post-form-subtitle">
                The more specific you are, the better builders can understand the demand.
              </p>
            </div>

            <form onSubmit={handleSubmit} className="post-form">
              {error && <p className="form-error">{error}</p>}

              {/* Title */}
              <div className="form-field">
                <label className="form-label">
                  Problem title <span className="form-required">*</span>
                </label>
                <input
                  className="form-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Describe the problem in one sentence"
                  maxLength={120}
                />
                <span className={`char-counter${title.length > 100 ? " char-counter--over" : ""}`}>
                  {title.length}/100
                </span>
              </div>

              {/* Description */}
              <div className="form-field">
                <label className="form-label">
                  Describe the problem <span className="form-required">*</span>
                </label>
                <textarea
                  className="form-textarea"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What exactly happens? When does it occur? What does it cost you?"
                  rows={5}
                />
              </div>

              {/* Category */}
              <div className="form-field">
                <label className="form-label">Category</label>
                <div className="category-pills">
                  {CATEGORIES.map((c) => (
                    <button
                      key={c}
                      type="button"
                      className={`category-pill${category === c ? " active" : ""}`}
                      onClick={() => setCategory(category === c ? "" : c)}
                    >
                      {c}
                    </button>
                  ))}
                </div>
              </div>

              {/* Audience */}
              <div className="form-field">
                <label className="form-label">Who faces this?</label>
                <input
                  className="form-input"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  placeholder="e.g. freelance designers, early-stage SaaS founders, remote teams"
                />
                <span className="form-hint">Help builders understand who has this problem.</span>
              </div>

              {/* Frequency + Severity */}
              <div className="post-two-col">
                <div className="form-field">
                  <label className="form-label">How often does this occur?</label>
                  <div className="option-pills">
                    {FREQUENCY_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        className={`option-pill${frequency === opt.value ? " active" : ""}`}
                        onClick={() => setFrequency(frequency === opt.value ? "" : opt.value)}
                      >
                        <span className="option-pill-label">{opt.label}</span>
                        <span className="option-pill-sub">{opt.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-field">
                  <label className="form-label">How painful is it?</label>
                  <div className="option-pills">
                    {SEVERITY_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        className={`option-pill option-pill--severity-${opt.value.toLowerCase()}${severity === opt.value ? " active" : ""}`}
                        onClick={() => setSeverity(severity === opt.value ? "" : opt.value)}
                      >
                        <span className="option-pill-label">{opt.label}</span>
                        <span className="option-pill-sub">{opt.sub}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Workaround */}
              <div className="form-field">
                <label className="form-label">Current workaround</label>
                <textarea
                  className="form-textarea form-textarea--sm"
                  value={workaround}
                  onChange={(e) => setWorkaround(e.target.value)}
                  placeholder="What do people do today to cope? (e.g. spreadsheets, manual process, a paid tool that doesn't quite fit)"
                  rows={3}
                />
                <span className="form-hint">Builders need to understand the status quo before they can improve it.</span>
              </div>

              {/* Tags */}
              <div className="form-field">
                <label className="form-label">Tags</label>
                <input
                  className="form-input"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="e.g. saas, validation, mvp (comma-separated)"
                />
              </div>

              <Button type="submit" fullWidth loading={loading}>
                {loading ? "Posting…" : "Post problem"}
              </Button>
            </form>
          </div>

          {/* Sidebar */}
          <aside className="post-sidebar">
            <div className="post-tips-card">
              <h3 className="post-tips-title">What makes a great problem?</h3>
              <ul className="post-tips-list">
                <li>
                  <span className="post-tip-icon">🎯</span>
                  <div>
                    <strong>Be specific</strong>
                    <p>"I can't find the right builders" is too vague. "Non-technical founders have no way to find technical co-founders during the idea stage" is actionable.</p>
                  </div>
                </li>
                <li>
                  <span className="post-tip-icon">😤</span>
                  <div>
                    <strong>Real pain, not feature ideas</strong>
                    <p>Describe what's broken, not your solution. Let builders figure out the how.</p>
                  </div>
                </li>
                <li>
                  <span className="post-tip-icon">👥</span>
                  <div>
                    <strong>Define who has it</strong>
                    <p>A problem felt by "everyone" is usually felt by no one. Narrow it down.</p>
                  </div>
                </li>
                <li>
                  <span className="post-tip-icon">🔁</span>
                  <div>
                    <strong>Frequency matters</strong>
                    <p>Problems people face daily get validated fast. Rare problems are harder to build a business on.</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="post-tips-card post-tips-card--categories">
              <h3 className="post-tips-title">Category guide</h3>
              <dl className="post-category-guide">
                <dt>SaaS</dt>
                <dd>B2B or B2C software pain points</dd>
                <dt>Validation</dt>
                <dd>Finding product-market fit, testing demand</dd>
                <dt>Community</dt>
                <dd>Connecting people, finding collaborators</dd>
                <dt>Productivity</dt>
                <dd>Workflows, tools, time management</dd>
                <dt>Developer Tools</dt>
                <dd>DX, infra, code quality, automation</dd>
              </dl>
            </div>
          </aside>
        </div>
      </div>
      <Footer />
    </>
  );
}
