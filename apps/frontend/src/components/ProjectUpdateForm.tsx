import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { UpdateType } from "./MilestoneTypeBadge";
import { useToast } from "../context/ToastContext";
import { POST_PROJECT_UPDATE } from "../graphql/mutations";
import { ProjectUpdate } from "./ProjectUpdateCard";

const TYPE_OPTIONS: { value: UpdateType; label: string }[] = [
  { value: "GENERIC",          label: "💬 Update" },
  { value: "MILESTONE_DAY1",   label: "🚀 Day 1" },
  { value: "MILESTONE_MVP",    label: "🛠️ MVP" },
  { value: "MILESTONE_LAUNCH", label: "🎉 Launch" },
  { value: "MILESTONE_OTHER",  label: "📌 Milestone" },
];

const URL_RE = /^https?:\/\//;

type Props = {
  projectId: string;
  onPosted: (update: ProjectUpdate) => void;
};

export function ProjectUpdateForm({ projectId, onPosted }: Props) {
  const { showToast } = useToast();
  const [open, setOpen] = useState(false);
  const [type, setType] = useState<UpdateType>("GENERIC");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [links, setLinks] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [postUpdate, { loading }] = useMutation(POST_PROJECT_UPDATE);

  function reset() {
    setType("GENERIC");
    setTitle("");
    setBody("");
    setImageUrls([]);
    setLinks([]);
    setError(null);
    setOpen(false);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const t = title.trim();
    const b = body.trim();
    if (t.length < 5 || t.length > 120) { setError("Title must be 5–120 characters"); return; }
    if (b.length < 20 || b.length > 5000) { setError("Body must be 20–5000 characters"); return; }
    const imgs = imageUrls.filter(Boolean);
    const lnks = links.filter(Boolean);
    for (const u of [...imgs, ...lnks]) {
      if (!URL_RE.test(u)) { setError("All URLs must start with http:// or https://"); return; }
    }
    if (imgs.length > 4) { setError("Max 4 image URLs"); return; }
    if (lnks.length > 6) { setError("Max 6 links"); return; }

    try {
      const { data } = await postUpdate({
        variables: { input: { projectId, type, title: t, body: b, imageUrls: imgs, links: lnks } },
      });
      onPosted((data as { postProjectUpdate: ProjectUpdate }).postProjectUpdate);
      showToast("Update posted", "success");
      reset();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to post update", "error");
    }
  }

  function setUrl(list: string[], setList: (v: string[]) => void, i: number, val: string) {
    const next = [...list];
    next[i] = val;
    setList(next);
  }

  function removeUrl(list: string[], setList: (v: string[]) => void, i: number) {
    setList(list.filter((_, idx) => idx !== i));
  }

  if (!open) {
    return (
      <button className="btn-primary btn-sm" onClick={() => setOpen(true)}>
        + Post update
      </button>
    );
  }

  return (
    <div className="update-form-card">
      <form onSubmit={handleSubmit} noValidate>
        {error && <p className="form-error" role="alert">{error}</p>}

        <div className="form-field">
          <label className="form-label">Type</label>
          <select className="form-input" value={type} onChange={(e) => setType(e.target.value as UpdateType)}>
            {TYPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </div>

        <div className="form-field">
          <label className="form-label">Title <span className="form-label-hint">(5–120)</span></label>
          <input
            className="form-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            placeholder="What happened?"
            aria-required="true"
          />
        </div>

        <div className="form-field">
          <label className="form-label">Body <span className="form-label-hint">(20–5000)</span></label>
          <textarea
            className="form-textarea"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={5}
            maxLength={5000}
            placeholder="Share what you built, learned, or shipped…"
            aria-required="true"
          />
          <span className="form-label-hint">{body.length}/5000</span>
        </div>

        <div className="form-field">
          <label className="form-label">Image URLs <span className="form-label-hint">(optional, max 4)</span></label>
          <div className="url-input-list">
            {imageUrls.map((url, i) => (
              <div key={i} className="url-list-item">
                <input className="form-input" value={url} onChange={(e) => setUrl(imageUrls, setImageUrls, i, e.target.value)} placeholder="https://" />
                <button type="button" className="url-list-remove" onClick={() => removeUrl(imageUrls, setImageUrls, i)} aria-label="Remove">✕</button>
              </div>
            ))}
            {imageUrls.length < 4 && (
              <button type="button" className="url-list-add" onClick={() => setImageUrls([...imageUrls, ""])}>+ Add image URL</button>
            )}
          </div>
        </div>

        <div className="form-field">
          <label className="form-label">Links <span className="form-label-hint">(optional, max 6)</span></label>
          <div className="url-input-list">
            {links.map((url, i) => (
              <div key={i} className="url-list-item">
                <input className="form-input" value={url} onChange={(e) => setUrl(links, setLinks, i, e.target.value)} placeholder="https://" />
                <button type="button" className="url-list-remove" onClick={() => removeUrl(links, setLinks, i)} aria-label="Remove">✕</button>
              </div>
            ))}
            {links.length < 6 && (
              <button type="button" className="url-list-add" onClick={() => setLinks([...links, ""])}>+ Add link</button>
            )}
          </div>
        </div>

        <div className="idea-form-actions">
          <button type="submit" className="btn-primary" disabled={loading}>{loading ? "Posting…" : "Post update"}</button>
          <button type="button" className="btn-ghost" onClick={reset}>Cancel</button>
        </div>
      </form>
    </div>
  );
}
