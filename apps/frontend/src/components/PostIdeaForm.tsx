import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { POST_IDEA } from "../graphql/mutations";
import { GET_IDEAS } from "../graphql/queries";
import { useToast } from "../context/ToastContext";

type PostIdeaFormProps = {
  problemId: string;
};

export function PostIdeaForm({ problemId }: PostIdeaFormProps) {
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [link, setLink] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [postIdea, { loading }] = useMutation(POST_IDEA, {
    refetchQueries: [{ query: GET_IDEAS, variables: { problemId } }],
  });

  function resetForm() {
    setTitle("");
    setDescription("");
    setLink("");
    setError(null);
    setOpen(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimTitle = title.trim();
    const trimDesc = description.trim();
    const trimLink = link.trim() || undefined;

    if (trimTitle.length < 5 || trimTitle.length > 120) {
      setError("Title must be 5–120 characters");
      return;
    }
    if (trimDesc.length < 20 || trimDesc.length > 2000) {
      setError("Description must be 20–2000 characters");
      return;
    }
    if (trimLink && !/^https?:\/\//.test(trimLink)) {
      setError("Link must start with http:// or https://");
      return;
    }

    try {
      await postIdea({
        variables: { input: { problemId, title: trimTitle, description: trimDesc, link: trimLink } },
      });
      showToast("Idea posted!", "success");
      resetForm();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to post idea";
      setError(msg);
      showToast(msg, "error");
    }
  }

  if (!open) {
    return (
      <button className="btn-primary" onClick={() => setOpen(true)}>
        + Share your idea
      </button>
    );
  }

  return (
    <form className="idea-form" onSubmit={handleSubmit} noValidate>
      <h4 className="idea-form-title">Share your idea</h4>

      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="form-field">
        <label className="form-label">
          Title <span className="form-label-hint">(5–120 chars)</span>
        </label>
        <input
          className="form-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="A concise name for your solution"
          maxLength={120}
          aria-required="true"
        />
      </div>

      <div className="form-field">
        <label className="form-label">
          Description <span className="form-label-hint">(20–2000 chars)</span>
        </label>
        <textarea
          className="form-textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Describe how your idea solves this problem"
          rows={4}
          maxLength={2000}
          aria-required="true"
        />
      </div>

      <div className="form-field">
        <label className="form-label">
          Link <span className="form-label-hint">(optional)</span>
        </label>
        <input
          className="form-input"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="https://..."
        />
      </div>

      <div className="idea-form-actions">
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Posting..." : "Post idea"}
        </button>
        <button type="button" className="btn-ghost" onClick={resetForm}>
          Cancel
        </button>
      </div>
    </form>
  );
}
