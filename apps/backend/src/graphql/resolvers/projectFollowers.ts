import { Firestore, FieldValue } from "firebase-admin/firestore";
import { inBackground } from "../../lib/background.js";
import { ProjectFollowerRecord } from "../types.js";
import { recomputeProjectScoreAsync } from "../lib/validationScore.js";
import { createNotification } from "./notifications.js";

function followerRef(projectId: string, userId: string, db: Firestore) {
  return db.doc(`projectFollowers/${projectId}_${userId}`);
}

export async function followProject(
  projectId: string,
  userId: string,
  db: Firestore
): Promise<void> {
  const ref = followerRef(projectId, userId, db);
  const projectRef = db.collection("projects").doc(projectId);

  let isNew = false;
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (snap.exists) return;
    const now = new Date().toISOString();
    tx.set(ref, { projectId, userId, createdAt: now } satisfies ProjectFollowerRecord);
    tx.update(projectRef, { followerCount: FieldValue.increment(1) });
    isNew = true;
  });

  inBackground(recomputeProjectScoreAsync(projectId, db));

  if (isNew) {
    inBackground(projectRef.get().then((doc) => {
      if (!doc.exists) return;
      const builderId = (doc.data() as { builderId: string }).builderId;
      if (builderId === userId) return;
      return createNotification({
        userId: builderId,
        type: "PROJECT_FOLLOWED",
        title: "Someone followed your project",
        body: (doc.data() as { title: string }).title,
        link: `/projects/${projectId}`,
      }, db);
    }));
  }
}

export async function unfollowProject(
  projectId: string,
  userId: string,
  db: Firestore
): Promise<void> {
  const ref = followerRef(projectId, userId, db);
  const projectRef = db.collection("projects").doc(projectId);

  await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return;
    tx.delete(ref);
    tx.update(projectRef, { followerCount: FieldValue.increment(-1) });
  });

  inBackground(recomputeProjectScoreAsync(projectId, db));
}

export async function isFollowing(
  projectId: string,
  userId: string,
  db: Firestore
): Promise<boolean> {
  const snap = await followerRef(projectId, userId, db).get();
  return snap.exists;
}

export async function listFollowedProjectIds(
  userId: string,
  db: Firestore
): Promise<string[]> {
  const snap = await db
    .collection("projectFollowers")
    .where("userId", "==", userId)
    .orderBy("createdAt", "desc")
    .get();
  return snap.docs.map((d) => (d.data() as ProjectFollowerRecord).projectId);
}

export async function listProjectFollowerIds(
  projectId: string,
  limit: number,
  offset: number,
  db: Firestore
): Promise<string[]> {
  const snap = await db
    .collection("projectFollowers")
    .where("projectId", "==", projectId)
    .orderBy("createdAt", "desc")
    .limit(limit)
    .offset(offset)
    .get();
  return snap.docs.map((d) => (d.data() as ProjectFollowerRecord).userId);
}
