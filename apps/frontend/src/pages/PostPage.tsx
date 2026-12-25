import "./PostPage.css";
import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useMutation, useQuery } from "@apollo/client/react";
import { Button } from "../components/Button";
import { Choices } from "../components/Choices";
import { Footer } from "../components/Footer";
import { Navbar } from "../components/Navbar";
import { ProblemDemandRow } from "../components/ProblemDemandRow";
import { TagPicker } from "../components/TagPicker";
import { useToast } from "../context/ToastContext";
import { POST_PROBLEM } from "../graphql/mutations";
import { GET_SIMILAR_PROBLEMS } from "../graphql/queries";
import { usePageTitle } from "../hooks/usePageTitle";
import { CATEGORIES, categoryLabel, hueClass, plural } from "../lib/format";

const MAX_TITLE = 100;

const CATEGORY_OPTIONS = CATEGORIES.map((c) => ({ value: c, label: categoryLabel(c) ?? c, className: `cat ${hueClass(c)}` }));

const FREQUENCY = [
  { value: "DAILY", label: "Daily", sub: "Every day" },
  { value: "WEEKLY", label: "Weekly", sub: "Most weeks" },
  { value: "MONTHLY", label: "Monthly", sub: "Most months" },
  { value: "RARELY", label: "Rarely", sub: "Now and then" },
];

const SEVERITY = [
  { value: "LOW", label: "Low", sub: "Annoying" },
  { value: "MEDIUM", label: "Medium", sub: "Slows me down" },
  { value: "HIGH", label: "High", sub: "Costs time or money" },
  { value: "BLOCKING", label: "Blocking", sub: "Work stops" },
];

/** A title that starts like this describes a product instead of a problem. */
const SOUNDS_LIKE_A_FIX = /^(an?|the)\s+(\w+\s+)?(app|tool|platform|website|site|service|plugin|bot|dashboard)\b|^(build|create|make|develop)\b/i;
const NAMES_NOBODY = /^(everyone|everybody|anyone|anybody|people|users|all)\.?$/i;

type Similar = { id: string; title: string; validationCount: number };

/** While someone types a title, look for problems that already say the same thing. */
function SimilarProblems({ title }: { title: string }) {
  const [text, setText] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setText(title.trim()), 450);
    return () => clearTimeout(timer);
  }, [title]);

  const { data } = useQuery<{ similarProblems: Similar[] }>(GET_SIMILAR_PROBLEMS, {
    variables: { text, limit: 3 },
    skip: text.length < 12,
  });
  const matches = text.length < 12 ? [] : data?.similarProblems ?? [];
  if (matches.length === 0) return null;

  return (
    <div className="post-similar" role="status">
      <p>Is it one of these? A vote on an existing problem counts for more than a second copy.</p>
      <ul>
        {matches.map((m) => (
          <li key={m.id}>
            <Link to={`/problems/${m.id}`} target="_blank">{m.title}</Link>
            <span>{plural(m.validationCount, "person", "people")}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PostPage() {
  usePageTitle("Post a problem");
  const navigate = useNavigate();
  const { showToast } = useToast();
  // The homepage search hands over what was typed when nothing matched.
  const [params] = useSearchParams();
  const [title, setTitle] = useState(() => (params.get("title") ?? "").slice(0, MAX_TITLE));
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [audience, setAudience] = useState("");
  const [frequency, setFrequency] = useState("");
  const [severity, setSeverity] = useState("");
  const [workaround, setWorkaround] = useState("");
  const [tags, setTags] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [postProblem, { loading }] = useMutation(POST_PROBLEM);

  const heading = title.trim();
  const checks = [
    { label: "Says what goes wrong in one sentence", done: heading.length >= 15 && heading.length <= MAX_TITLE },
    { label: "Is a problem, not a product idea", done: heading.length >= 15 && !SOUNDS_LIKE_A_FIX.test(heading) },
    { label: "Tells what happens and what it costs", done: description.trim().length >= 80 },
    { label: "Names a group of people", done: audience.trim().length >= 4 && !NAMES_NOBODY.test(audience.trim()) },
    { label: "Says how often and how bad", done: Boolean(frequency && severity) },
  ];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!title.trim()) { setError("Give the problem a title."); return; }
    if (title.length > MAX_TITLE) { setError(`Shorten the title to ${MAX_TITLE} characters.`); return; }
    if (!description.trim()) { setError("Describe what happens."); return; }

    try {
      const { data } = await postProblem({
        variables: {
          input: {
            title: title.trim(),
            description: description.trim(),
            category: category || undefined,
            tags,
            audience: audience.trim() || undefined,
            frequency: frequency || undefined,
            severity: severity || undefined,
            workaround: workaround.trim() || undefined,
          },
        },
      });
      showToast("Problem posted.", "success");
      navigate(`/problems/${(data as { postProblem: { id: string } }).postProblem.id}`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Your problem was not posted. Try again.";
      setError(msg);
      showToast(msg, "error");
    }
  }

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <header className="page-head">
          <h1 className="page-title page-title--large">Post a problem</h1>
          <p className="page-lede">Say what goes wrong and who it happens to. Leave the fix to the builders.</p>
        </header>

        <div className="form-with-aside">
          <form onSubmit={handleSubmit} className="panel">
            <section className="form-section">
              <h2>What goes wrong</h2>
              <div className="form-field">
                <label className="form-label" htmlFor="post-title">The problem in one sentence <span className="form-required">*</span></label>
                <input className="form-input" id="post-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Invoices fail and nobody tells me" maxLength={MAX_TITLE + 20} />
                <span className={`char-counter${title.length > MAX_TITLE ? " char-counter--over" : ""}`}>{title.length}/{MAX_TITLE}</span>
                <SimilarProblems title={title} />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="post-desc">What happens <span className="form-required">*</span></label>
                <textarea className="form-textarea" id="post-desc" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="When does it happen? What have you lost to it?" rows={6} />
              </div>
              <Choices label="Category" options={CATEGORY_OPTIONS} selected={[category]} onToggle={(v) => setCategory(category === v ? "" : v)} />
            </section>

            <section className="form-section">
              <h2>Who it happens to</h2>
              <div className="form-field">
                <label className="form-label" htmlFor="post-audience">Who has this problem?</label>
                <input className="form-input" id="post-audience" value={audience} onChange={(e) => setAudience(e.target.value)} placeholder="Freelance designers with more than five clients" />
              </div>
              <Choices label="How often does it happen?" options={FREQUENCY} selected={[frequency]} onToggle={(v) => setFrequency(frequency === v ? "" : v)} />
              <Choices label="How bad is it?" options={SEVERITY} selected={[severity]} onToggle={(v) => setSeverity(severity === v ? "" : v)} />
            </section>

            <section className="form-section">
              <h2>Good to know</h2>
              <div className="form-field">
                <label className="form-label" htmlFor="post-workaround">What do people do today? <span className="form-label-hint">optional</span></label>
                <textarea className="form-textarea" id="post-workaround" value={workaround} onChange={(e) => setWorkaround(e.target.value)} placeholder="A spreadsheet, doing it by hand, a paid tool that half works" rows={3} />
              </div>
              <div className="form-field">
                <p className="form-label">Tags <span className="form-label-hint">optional</span></p>
                <TagPicker value={tags} onChange={setTags} />
              </div>
            </section>

            <div className="form-end">
              {error && <p className="form-error" role="alert">{error}</p>}
              <Button type="submit" size="lg" loading={loading}>Post problem</Button>
            </div>
          </form>

          <aside className="form-aside">
            <div className="post-preview">
              <h2>How it will look</h2>
              {/* inert: a picture of the row, not something to click */}
              <div className={`problem-list${heading ? "" : " is-empty"}`} inert>
                <ProblemDemandRow
                  most={1}
                  problem={{ id: "preview", title: heading || "Your problem goes here", description: description.trim(), category: category || null, severity, validationCount: 0, commentCount: 0, createdAt: new Date().toISOString() }}
                />
              </div>
            </div>
            <div>
              <h2>What gets votes</h2>
              <ul className="post-checks">
                {checks.map((c) => (
                  <li key={c.label} className={c.done ? "is-done" : undefined}>
                    <svg viewBox="0 0 22 22" aria-hidden="true"><circle cx="11" cy="11" r="10" /><path d="M6.8 11.3l2.9 2.9 5.5-6" /></svg>
                    <span>{c.label}{c.done && <span className="sr-only"> (done)</span>}</span>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
      <Footer />
    </>
  );
}
