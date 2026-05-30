import "./PostPage.css";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation } from "@apollo/client/react";
import { Navbar } from "../components/Navbar";
import { POST_PROBLEM } from "../graphql/mutations";

const CATEGORIES = ["SaaS", "Validation", "Community", "Productivity", "Other"];

export function PostPage() {
  const navigate = useNavigate();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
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
          },
        },
      });
      navigate(`/problems/${(data as { postProblem: { id: string } }).postProblem.id}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to post problem");
    }
  }

  return (
    <>
      <Navbar />
      <div className="page-shell">
        <div className="post-form-card">
          <h2>Post a problem</h2>
          <form
            onSubmit={handleSubmit}
            style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}
          >
            {error && <p className="error-msg">{error}</p>}

            <div className="form-field">
              <label className="form-label">Title</label>
              <input
                className="form-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="What's the problem in one sentence?"
                maxLength={120}
              />
              <span className="char-counter" style={{ color: title.length > 100 ? "var(--danger)" : undefined }}>
                {title.length}/100
              </span>
            </div>

            <div className="form-field">
              <label className="form-label">Description</label>
              <textarea
                className="form-textarea"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the problem in detail..."
              />
            </div>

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

            <div className="form-field">
              <label className="form-label">Tags (comma-separated)</label>
              <input
                className="form-input"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="e.g. saas, validation, mvp"
              />
            </div>

            <button type="submit" className="btn-primary" disabled={loading} style={{ width: "100%" }}>
              {loading ? "Posting..." : "Post problem"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
}
