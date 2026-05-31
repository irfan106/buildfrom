import { useState } from "react";
import { useMutation } from "@apollo/client/react";
import { MilestoneTypeBadge, UpdateType } from "./MilestoneTypeBadge";
import { Button } from "./Button";
import { ImageGrid } from "./ImageGrid";
import { LinkList } from "./LinkList";
import { useToast } from "../context/ToastContext";
import { EDIT_PROJECT_UPDATE, DELETE_PROJECT_UPDATE } from "../graphql/mutations";

type ProjectUpdate = {
  id: string;
  projectId: string;
  authorId: string;
  type: UpdateType;
  title: string;
  body: string;
  imageUrls: string[];
  links: string[];
  createdAt: string;
  updatedAt: string;
  author?: { id: string; displayName: string } | null;
};

type Props = {
  update: ProjectUpdate;
  isAuthor: boolean;
  onDeleted: (id: string) => void;
  onUpdated: (u: ProjectUpdate) => void;
};

const TYPE_OPTIONS: UpdateType[] = ["GENERIC", "MILESTONE_DAY1", "MILESTONE_MVP", "MILESTONE_LAUNCH", "MILESTONE_OTHER"];
const URL_RE = /^https?:\/\//;

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export function ProjectUpdateCard({ update, isAuthor, onDeleted, onUpdated }: Props) {
  const { showToast } = useToast();

  const [editing, setEditing] = useState(false);
  const [editTitle, setEditTitle] = useState(update.title);
  const [editBody, setEditBody] = useState(update.body);
  const [editType, setEditType] = useState<UpdateType>(update.type);
  const [editImageUrls, setEditImageUrls] = useState<string[]>(update.imageUrls);
  const [editLinks, setEditLinks] = useState<string[]>(update.links);
  const [editError, setEditError] = useState<string | null>(null);

  const [editUpdate, { loading: saving }] = useMutation(EDIT_PROJECT_UPDATE);
  const [deleteUpdate, { loading: deleting }] = useMutation(DELETE_PROJECT_UPDATE);

  const isMilestone = update.type !== "GENERIC";

  function startEdit() {
    setEditTitle(update.title);
    setEditBody(update.body);
    setEditType(update.type);
    setEditImageUrls([...update.imageUrls]);
    setEditLinks([...update.links]);
    setEditError(null);
    setEditing(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setEditError(null);
    const title = editTitle.trim();
    const body = editBody.trim();
    if (title.length < 5 || title.length > 120) { setEditError("Title must be 5–120 characters"); return; }
    if (body.length < 20 || body.length > 5000) { setEditError("Body must be 20–5000 characters"); return; }
    const imageUrls = editImageUrls.filter(Boolean);
    const links = editLinks.filter(Boolean);
    for (const u of [...imageUrls, ...links]) {
      if (!URL_RE.test(u)) { setEditError("All URLs must start with http:// or https://"); return; }
    }
    if (imageUrls.length > 4) { setEditError("Max 4 image URLs"); return; }
    if (links.length > 6) { setEditError("Max 6 links"); return; }
    try {
      const { data } = await editUpdate({ variables: { updateId: update.id, input: { title, body, type: editType, imageUrls, links } } });
      onUpdated({ ...update, ...(data as { editProjectUpdate: Partial<ProjectUpdate> }).editProjectUpdate });
      setEditing(false);
      showToast("Update saved", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to save", "error");
    }
  }

  async function handleDelete() {
    if (!window.confirm("Delete this update?")) return;
    try {
      await deleteUpdate({ variables: { updateId: update.id } });
      onDeleted(update.id);
      showToast("Update deleted", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to delete", "error");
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

  if (editing) {
    return (
      <div className={`update-card${isMilestone ? " is-milestone" : ""}`}>
        <form onSubmit={handleSave} noValidate>
          {editError && <p className="form-error" role="alert">{editError}</p>}

          <div className="form-field">
            <label className="form-label">Type</label>
            <select className="form-input" value={editType} onChange={(e) => setEditType(e.target.value as UpdateType)}>
              {TYPE_OPTIONS.map((t) => <option key={t} value={t}>{t.replace("MILESTONE_", "Milestone: ").replace("_", " ")}</option>)}
            </select>
          </div>

          <div className="form-field">
            <label className="form-label">Title <span className="form-label-hint">(5–120)</span></label>
            <input className="form-input" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} maxLength={120} />
          </div>

          <div className="form-field">
            <label className="form-label">Body <span className="form-label-hint">(20–5000)</span></label>
            <textarea className="form-textarea" value={editBody} onChange={(e) => setEditBody(e.target.value)} rows={5} maxLength={5000} />
            <span className="form-label-hint">{editBody.length}/5000</span>
          </div>

          <div className="form-field">
            <label className="form-label">Image URLs <span className="form-label-hint">(max 4)</span></label>
            <div className="url-input-list">
              {editImageUrls.map((url, i) => (
                <div key={i} className="url-list-item">
                  <input className="form-input" value={url} onChange={(e) => setUrl(editImageUrls, setEditImageUrls, i, e.target.value)} placeholder="https://" />
                  <button type="button" className="url-list-remove" onClick={() => removeUrl(editImageUrls, setEditImageUrls, i)} aria-label="Remove">✕</button>
                </div>
              ))}
              {editImageUrls.length < 4 && (
                <button type="button" className="url-list-add" onClick={() => setEditImageUrls([...editImageUrls, ""])}>+ Add image URL</button>
              )}
            </div>
          </div>

          <div className="form-field">
            <label className="form-label">Links <span className="form-label-hint">(max 6)</span></label>
            <div className="url-input-list">
              {editLinks.map((url, i) => (
                <div key={i} className="url-list-item">
                  <input className="form-input" value={url} onChange={(e) => setUrl(editLinks, setEditLinks, i, e.target.value)} placeholder="https://" />
                  <button type="button" className="url-list-remove" onClick={() => removeUrl(editLinks, setEditLinks, i)} aria-label="Remove">✕</button>
                </div>
              ))}
              {editLinks.length < 6 && (
                <button type="button" className="url-list-add" onClick={() => setEditLinks([...editLinks, ""])}>+ Add link</button>
              )}
            </div>
          </div>

          <div className="idea-form-actions">
            <Button type="submit" size="sm" loading={saving}>{saving ? "Saving…" : "Save"}</Button>
            <Button variant="outlined" size="sm" onClick={() => setEditing(false)}>Cancel</Button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className={`update-card${isMilestone ? " is-milestone" : ""}`}>
      <div className="update-card-header">
        <MilestoneTypeBadge type={update.type} />
        {isAuthor && (
          <div className="update-card-actions">
            <Button variant="outlined" size="sm" onClick={startEdit}>Edit</Button>
            <Button variant="outlined" size="sm" destructive onClick={handleDelete} disabled={deleting}>
              {deleting ? "Deleting…" : "Delete"}
            </Button>
          </div>
        )}
      </div>

      <h4 className="update-card-title">{update.title}</h4>
      <p className="update-card-body">{update.body}</p>

      {update.imageUrls.length > 0 && <ImageGrid urls={update.imageUrls} />}
      {update.links.length > 0 && <LinkList links={update.links} />}

      <div className="update-card-meta">
        {update.author && <span>{update.author.displayName}</span>}
        <span>·</span>
        <span>{formatDate(update.createdAt)}</span>
        {update.updatedAt !== update.createdAt && <span>(edited)</span>}
      </div>
    </div>
  );
}

export type { ProjectUpdate };
