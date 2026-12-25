import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { POST_IDEA } from "../graphql/mutations";
import { Button } from "./Button";
import { GET_IDEAS } from "../graphql/queries";
import { useToast } from "../context/ToastContext";

type Props = { problemId: string; onClose: () => void };

export function PostIdeaForm({ problemId, onClose }: Props) {
  const { showToast } = useToast();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [link, setLink] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [postIdea, { loading }] = useMutation(POST_IDEA, {
    refetchQueries: [{ query: GET_IDEAS, variables: { problemId } }],
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const trimTitle = title.trim();
    const trimDesc = description.trim();
    const trimLink = link.trim() || undefined;

    if (trimTitle.length < 5 || trimTitle.length > 120) {
      setError("Title needs 5 to 120 characters");
      return;
    }
    if (trimDesc.length < 20 || trimDesc.length > 2000) {
      setError("Description needs 20 to 2000 characters");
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
      showToast("Idea posted.", "success");
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to post idea";
      setError(msg);
      showToast(msg, "error");
    }
  }

  return (
    <form className="idea-form" onSubmit={handleSubmit} noValidate>
      <h3>Propose a fix</h3>

      {error && <p className="form-error" role="alert">{error}</p>}

      <div className="form-field">
        <label className="form-label" htmlFor="post-idea-form-1">
          Title <span className="form-label-hint">5 to 120 characters</span>
        </label>
        <input id="post-idea-form-1"
          className="form-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          autoFocus
          placeholder="A short name for your fix"
          maxLength={120}
          aria-required="true"
        />
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="post-idea-form-2">
          Description <span className="form-label-hint">20 to 2000 characters</span>
        </label>
        <textarea id="post-idea-form-2"
          className="form-textarea"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="How it works, and why it fixes the problem"
          rows={4}
          maxLength={2000}
          aria-required="true"
        />
      </div>

      <div className="form-field">
        <label className="form-label" htmlFor="post-idea-form-3">
          Link <span className="form-label-hint">Optional</span>
        </label>
        <input id="post-idea-form-3"
          className="form-input"
          value={link}
          onChange={(e) => setLink(e.target.value)}
          placeholder="https://..."
        />
      </div>

      <div className="idea-form-actions">
        <Button type="submit" loading={loading}>
          {loading ? "Posting…" : "Post idea"}
        </Button>
        <Button variant="outlined" onClick={onClose}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
