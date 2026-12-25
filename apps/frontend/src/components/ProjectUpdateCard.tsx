import "./ProjectUpdate.css";
import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation } from "@apollo/client/react";
import { MilestoneTypeBadge, UPDATE_TYPE_OPTIONS, type UpdateType } from "./MilestoneTypeBadge";
import { Button } from "./Button";
import { Select } from "./Select";
import { ImageGrid } from "./ImageGrid";
import { LinkList } from "./LinkList";
import { useToast } from "../context/ToastContext";
import { EDIT_PROJECT_UPDATE, DELETE_PROJECT_UPDATE } from "../graphql/mutations";
import { CloseIcon } from "./CloseIcon";
import { CodeText } from "./CodeText";
import { shortDate } from "../lib/format";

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
  /** Set when the update has a page of its own, where its title is the main heading */
  page?: boolean;
  onDeleted: (id: string) => void;
  onUpdated: (u: ProjectUpdate) => void;
};

const URL_RE = /^https?:\/\//;

export function ProjectUpdateCard({ update, isAuthor, page = false, onDeleted, onUpdated }: Props) {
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
    if (title.length < 5 || title.length > 120) { setEditError("Title needs 5 to 120 characters"); return; }
    if (body.length < 20 || body.length > 5000) { setEditError("Body needs 20 to 5000 characters"); return; }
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
            <label className="form-label" htmlFor="project-update-card-1">Type</label>
            <Select id="project-update-card-1" value={editType} options={UPDATE_TYPE_OPTIONS} onChange={setEditType} />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="project-update-card-2">Title <span className="form-label-hint">5 to 120 characters</span></label>
            <input id="project-update-card-2" className="form-input" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} maxLength={120} />
          </div>

          <div className="form-field">
            <label className="form-label" htmlFor="project-update-card-3">Body <span className="form-label-hint">20 to 5000 characters</span></label>
            <textarea id="project-update-card-3" className="form-textarea" value={editBody} onChange={(e) => setEditBody(e.target.value)} rows={5} maxLength={5000} />
            <span className="form-label-hint">{editBody.length}/5000</span>
          </div>

          <div className="form-field">
            <span className="form-label" id="project-update-card-4">Images <span className="form-label-hint">Up to 4</span></span>
            <div role="group" aria-labelledby="project-update-card-4" className="url-input-list">
              {editImageUrls.map((url, i) => (
                <div key={i} className="url-list-item">
                  <input className="form-input" value={url} onChange={(e) => setUrl(editImageUrls, setEditImageUrls, i, e.target.value)} placeholder="https://" />
                  <button type="button" className="url-list-remove" onClick={() => removeUrl(editImageUrls, setEditImageUrls, i)} aria-label="Remove"><CloseIcon /></button>
                </div>
              ))}
              {editImageUrls.length < 4 && (
                <button type="button" className="url-list-add" onClick={() => setEditImageUrls([...editImageUrls, ""])}>Add an image link</button>
              )}
            </div>
          </div>

          <div className="form-field">
            <span className="form-label" id="project-update-card-5">Links <span className="form-label-hint">Up to 6</span></span>
            <div role="group" aria-labelledby="project-update-card-5" className="url-input-list">
              {editLinks.map((url, i) => (
                <div key={i} className="url-list-item">
                  <input className="form-input" value={url} onChange={(e) => setUrl(editLinks, setEditLinks, i, e.target.value)} placeholder="https://" />
                  <button type="button" className="url-list-remove" onClick={() => removeUrl(editLinks, setEditLinks, i)} aria-label="Remove"><CloseIcon /></button>
                </div>
              ))}
              {editLinks.length < 6 && (
                <button type="button" className="url-list-add" onClick={() => setEditLinks([...editLinks, ""])}>Add a link</button>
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
    <article className={`update-card${isMilestone ? " is-milestone" : ""}${page ? " update-card--page" : ""}`}>
      <div className="update-card-header">
        <p className="detail-meta">
          {isMilestone && <MilestoneTypeBadge type={update.type} />}
          <span>{shortDate(update.createdAt)}</span>
          {update.author && <Link to={`/profile/${update.author.id}`}>{update.author.displayName}</Link>}
          {update.updatedAt !== update.createdAt && <span>Edited</span>}
        </p>
        {isAuthor && (
          <div className="update-card-actions">
            <button type="button" className="text-btn" onClick={startEdit}>Edit</button>
            <button type="button" className="text-btn" onClick={handleDelete} disabled={deleting}>{deleting ? "Deleting…" : "Delete"}</button>
          </div>
        )}
      </div>

      {page
        ? <h1>{update.title}</h1>
        : <h3><Link to={`/projects/${update.projectId}/updates/${update.id}`}>{update.title}</Link></h3>}
      <p className="update-card-body"><CodeText text={update.body} /></p>
      {update.imageUrls.length > 0 && <ImageGrid urls={update.imageUrls} />}
      <LinkList links={update.links} />
    </article>
  );
}

export type { ProjectUpdate };
