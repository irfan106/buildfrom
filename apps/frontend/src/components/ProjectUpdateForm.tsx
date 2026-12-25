import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { UPDATE_TYPE_OPTIONS, type UpdateType } from "./MilestoneTypeBadge";
import { Button } from "./Button";
import { Select } from "./Select";
import { useToast } from "../context/ToastContext";
import { POST_PROJECT_UPDATE } from "../graphql/mutations";
import { ProjectUpdate } from "./ProjectUpdateCard";
import { CloseIcon } from "./CloseIcon";

const URL_RE = /^https?:\/\//;

type Props = {
  projectId: string;
  onClose: () => void;
  onPosted: (update: ProjectUpdate) => void;
};

export function ProjectUpdateForm({ projectId, onPosted, onClose }: Props) {
  const { showToast } = useToast();
  const [type, setType] = useState<UpdateType>("GENERIC");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [links, setLinks] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const [postUpdate, { loading }] = useMutation(POST_PROJECT_UPDATE);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const t = title.trim();
    const b = body.trim();
    if (t.length < 5 || t.length > 120) { setError("Title needs 5 to 120 characters"); return; }
    if (b.length < 20 || b.length > 5000) { setError("Body needs 20 to 5000 characters"); return; }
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
      onClose();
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

  return (
    <div className="update-form-card">
      <form onSubmit={handleSubmit} noValidate>
        {error && <p className="form-error" role="alert">{error}</p>}

        <div className="form-field">
          <label className="form-label" htmlFor="project-update-form-1">Type</label>
          <Select id="project-update-form-1" value={type} options={UPDATE_TYPE_OPTIONS} onChange={setType} />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="project-update-form-2">Title <span className="form-label-hint">5 to 120 characters</span></label>
          <input id="project-update-form-2"
            className="form-input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={120}
            placeholder="What happened?"
            aria-required="true"
          />
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="project-update-form-3">Body <span className="form-label-hint">20 to 5000 characters</span></label>
          <textarea id="project-update-form-3"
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
          <span className="form-label" id="project-update-form-4">Images <span className="form-label-hint">Optional, up to 4</span></span>
          <div role="group" aria-labelledby="project-update-form-4" className="url-input-list">
            {imageUrls.map((url, i) => (
              <div key={i} className="url-list-item">
                <input className="form-input" value={url} onChange={(e) => setUrl(imageUrls, setImageUrls, i, e.target.value)} placeholder="https://" />
                <button type="button" className="url-list-remove" onClick={() => removeUrl(imageUrls, setImageUrls, i)} aria-label="Remove"><CloseIcon /></button>
              </div>
            ))}
            {imageUrls.length < 4 && (
              <button type="button" className="url-list-add" onClick={() => setImageUrls([...imageUrls, ""])}>Add an image link</button>
            )}
          </div>
        </div>

        <div className="form-field">
          <span className="form-label" id="project-update-form-5">Links <span className="form-label-hint">Optional, up to 6</span></span>
          <div role="group" aria-labelledby="project-update-form-5" className="url-input-list">
            {links.map((url, i) => (
              <div key={i} className="url-list-item">
                <input className="form-input" value={url} onChange={(e) => setUrl(links, setLinks, i, e.target.value)} placeholder="https://" />
                <button type="button" className="url-list-remove" onClick={() => removeUrl(links, setLinks, i)} aria-label="Remove"><CloseIcon /></button>
              </div>
            ))}
            {links.length < 6 && (
              <button type="button" className="url-list-add" onClick={() => setLinks([...links, ""])}>Add a link</button>
            )}
          </div>
        </div>

        <div className="idea-form-actions">
          <Button type="submit" loading={loading}>{loading ? "Posting…" : "Post update"}</Button>
          <Button variant="outlined" onClick={onClose}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
