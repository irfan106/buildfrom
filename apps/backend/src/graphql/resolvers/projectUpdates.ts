import { Firestore, FieldValue } from "firebase-admin/firestore";
import { inBackground } from "../../lib/background.js";
import { GraphQLError } from "graphql";
import { ProjectUpdateRecord, ProjectUpdateType } from "../types.js";
import { createNotification } from "./notifications.js";

const URL_RE = /^https?:\/\//;
const MILESTONE_UNIQUE = new Set<ProjectUpdateType>(["MILESTONE_DAY1", "MILESTONE_MVP", "MILESTONE_LAUNCH"]);

function validateUrls(urls: string[], max: number, field: string): string[] {
  const deduped = [...new Set(urls)];
  if (deduped.length > max) {
    throw new GraphQLError(`${field} may contain at most ${max} URLs`, { extensions: { code: "BAD_USER_INPUT" } });
  }
  for (const u of deduped) {
    if (!URL_RE.test(u)) {
      throw new GraphQLError(`${field}: each URL must start with http:// or https://`, { extensions: { code: "BAD_USER_INPUT" } });
    }
  }
  return deduped;
}

function toGQL(record: ProjectUpdateRecord) {
  return record;
}

export async function listProjectUpdates(
  projectId: string,
  limit: number,
  offset: number,
  db: Firestore
): Promise<ProjectUpdateRecord[]> {
  const snap = await db
    .collection("projectUpdates")
    .where("projectId", "==", projectId)
    .where("deletedAt", "==", null)
    .orderBy("createdAt", "desc")
    .limit(limit)
    .offset(offset)
    .get();
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProjectUpdateRecord, "id">) }));
}

export async function getProjectUpdate(
  id: string,
  db: Firestore
): Promise<ProjectUpdateRecord | null> {
  const doc = await db.collection("projectUpdates").doc(id).get();
  if (!doc.exists) return null;
  const data = doc.data() as Omit<ProjectUpdateRecord, "id">;
  if (data.deletedAt !== null) return null;
  return { id: doc.id, ...data };
}

export async function createProjectUpdate(
  input: {
    projectId: string;
    type: ProjectUpdateType;
    title: string;
    body: string;
    imageUrls?: string[];
    links?: string[];
  },
  userId: string,
  db: Firestore
): Promise<ProjectUpdateRecord> {
  const title = input.title.trim();
  const body = input.body.trim();

  if (title.length < 5 || title.length > 120) {
    throw new GraphQLError("Title must be 5–120 characters", { extensions: { code: "BAD_USER_INPUT" } });
  }
  if (body.length < 20 || body.length > 5000) {
    throw new GraphQLError("Body must be 20–5000 characters", { extensions: { code: "BAD_USER_INPUT" } });
  }

  const imageUrls = validateUrls(input.imageUrls ?? [], 4, "imageUrls");
  const links = validateUrls(input.links ?? [], 6, "links");

  const projectRef = db.collection("projects").doc(input.projectId);
  const projectDoc = await projectRef.get();
  if (!projectDoc.exists) {
    throw new GraphQLError("Project not found", { extensions: { code: "NOT_FOUND" } });
  }
  const projectData = projectDoc.data()!;
  if (projectData.builderId !== userId) {
    throw new GraphQLError("Only the project builder can post updates", { extensions: { code: "FORBIDDEN" } });
  }

  if (MILESTONE_UNIQUE.has(input.type)) {
    const existing = await db
      .collection("projectUpdates")
      .where("projectId", "==", input.projectId)
      .where("type", "==", input.type)
      .where("deletedAt", "==", null)
      .limit(1)
      .get();
    if (!existing.empty) {
      const label = input.type === "MILESTONE_DAY1" ? "Day 1" : input.type === "MILESTONE_MVP" ? "MVP" : "Launch";
      throw new GraphQLError(`${label} milestone already posted`, { extensions: { code: "BAD_USER_INPUT" } });
    }
  }

  const now = new Date().toISOString();
  const updateId = crypto.randomUUID();
  const record: ProjectUpdateRecord = {
    id: updateId,
    projectId: input.projectId,
    authorId: userId,
    type: input.type,
    title,
    body,
    imageUrls,
    links,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
  };

  const batch = db.batch();
  batch.set(db.collection("projectUpdates").doc(updateId), record);
  batch.update(projectRef, {
    updateCount: FieldValue.increment(1),
    lastUpdateAt: now,
    updatedAt: now,
  });
  await batch.commit();

  // Notify all followers (fire-and-forget)
  inBackground(db.collection("projectFollowers")
    .where("projectId", "==", input.projectId)
    .get()
    .then((snap) => {
      const notifications = snap.docs
        .map((d) => d.data().userId as string)
        .filter((followerId) => followerId !== userId)
        .map((followerId) =>
          createNotification({
            userId: followerId,
            type: "PROJECT_UPDATE",
            title: `New update: ${title}`,
            body: body.slice(0, 120),
            link: `/projects/${input.projectId}/updates/${updateId}`,
          }, db)
        );
      return Promise.all(notifications);
    }));

  return toGQL(record);
}

export async function editProjectUpdate(
  updateId: string,
  input: {
    title?: string;
    body?: string;
    imageUrls?: string[];
    links?: string[];
    type?: ProjectUpdateType;
  },
  userId: string,
  db: Firestore
): Promise<ProjectUpdateRecord> {
  const ref = db.collection("projectUpdates").doc(updateId);
  const doc = await ref.get();
  if (!doc.exists) {
    throw new GraphQLError("Update not found", { extensions: { code: "NOT_FOUND" } });
  }
  const data = doc.data() as Omit<ProjectUpdateRecord, "id">;
  if (data.deletedAt !== null) {
    throw new GraphQLError("Update has been deleted", { extensions: { code: "NOT_FOUND" } });
  }
  if (data.authorId !== userId) {
    throw new GraphQLError("Only the author can edit this update", { extensions: { code: "FORBIDDEN" } });
  }

  const patch: Partial<ProjectUpdateRecord> = { updatedAt: new Date().toISOString() };

  if (input.title !== undefined) {
    const title = input.title.trim();
    if (title.length < 5 || title.length > 120) {
      throw new GraphQLError("Title must be 5–120 characters", { extensions: { code: "BAD_USER_INPUT" } });
    }
    patch.title = title;
  }
  if (input.body !== undefined) {
    const body = input.body.trim();
    if (body.length < 20 || body.length > 5000) {
      throw new GraphQLError("Body must be 20–5000 characters", { extensions: { code: "BAD_USER_INPUT" } });
    }
    patch.body = body;
  }
  if (input.imageUrls !== undefined) patch.imageUrls = validateUrls(input.imageUrls, 4, "imageUrls");
  if (input.links !== undefined) patch.links = validateUrls(input.links, 6, "links");
  if (input.type !== undefined) patch.type = input.type;

  await ref.update(patch);
  return toGQL({ id: updateId, ...data, ...patch });
}

export async function deleteProjectUpdate(
  updateId: string,
  userId: string,
  db: Firestore
): Promise<boolean> {
  const ref = db.collection("projectUpdates").doc(updateId);
  const projectsCol = db.collection("projects");

  await db.runTransaction(async (tx) => {
    const doc = await tx.get(ref);
    if (!doc.exists) {
      throw new GraphQLError("Update not found", { extensions: { code: "NOT_FOUND" } });
    }
    const data = doc.data() as Omit<ProjectUpdateRecord, "id">;
    if (data.deletedAt !== null) {
      throw new GraphQLError("Update already deleted", { extensions: { code: "BAD_USER_INPUT" } });
    }
    if (data.authorId !== userId) {
      throw new GraphQLError("Only the author can delete this update", { extensions: { code: "FORBIDDEN" } });
    }
    const now = new Date().toISOString();
    tx.update(ref, { deletedAt: now, updatedAt: now });
    tx.update(projectsCol.doc(data.projectId), {
      updateCount: FieldValue.increment(-1),
      updatedAt: now,
    });
  });

  return true;
}
