import { Firestore, FieldValue } from "firebase-admin/firestore";
import { inBackground } from "../../lib/background.js";
import { GraphQLError } from "graphql";
import { PayIntentRecord, PriceWillingness } from "../types.js";
import { computeScore } from "../lib/validationScore.js";
import { createNotification } from "./notifications.js";

function payIntentDocId(projectId: string, userId: string): string {
  return `${projectId}_${userId}`;
}

export async function recordPayIntent(
  input: { projectId: string; priceWillingness?: PriceWillingness; note?: string },
  userId: string,
  db: Firestore
): Promise<PayIntentRecord> {
  const note = input.note?.trim() ?? null;
  if (note !== null && note.length > 500) {
    throw new GraphQLError("Note must be ≤500 characters", { extensions: { code: "BAD_USER_INPUT" } });
  }

  const docId = payIntentDocId(input.projectId, userId);
  const intentRef = db.collection("payIntents").doc(docId);
  const projectRef = db.collection("projects").doc(input.projectId);
  let record: PayIntentRecord | null = null;

  await db.runTransaction(async (tx) => {
    const projectSnap = await tx.get(projectRef);
    if (!projectSnap.exists) {
      throw new GraphQLError("Project not found", { extensions: { code: "NOT_FOUND" } });
    }
    const pData = projectSnap.data()!;

    const intentSnap = await tx.get(intentRef);
    const isNew = !intentSnap.exists;

    let voteCount = 0;
    const ideaId = (pData.ideaId as string) ?? null;
    if (ideaId) {
      const ideaSnap = await tx.get(db.collection("ideas").doc(ideaId));
      if (ideaSnap.exists) voteCount = (ideaSnap.data()!.voteCount as number) ?? 0;
    }
    const problemSnap = await tx.get(db.collection("problems").doc(pData.problemId as string));
    const commentCount = problemSnap.exists ? ((problemSnap.data()!.commentCount as number) ?? 0) : 0;

    const currentPayIntentCount = (pData.payIntentCount as number) ?? 0;
    const newPayIntentCount = isNew ? currentPayIntentCount + 1 : currentPayIntentCount;
    const { total } = computeScore({
      voteCount,
      waitlistCount: (pData.waitlistCount as number) ?? 0,
      followerCount: (pData.followerCount as number) ?? 0,
      commentCount,
      payIntentCount: newPayIntentCount,
    });

    const now = new Date().toISOString();
    const priceWillingness = input.priceWillingness ?? null;

    if (isNew) {
      record = { id: docId, projectId: input.projectId, userId, priceWillingness, note, createdAt: now, updatedAt: now };
      tx.set(intentRef, { projectId: input.projectId, userId, priceWillingness, note, createdAt: now, updatedAt: now });
      tx.update(projectRef, { payIntentCount: FieldValue.increment(1), validationScore: total, scoreUpdatedAt: now });

      const builderId = pData.builderId as string;
      if (builderId !== userId) {
        inBackground(createNotification({
          userId: builderId,
          type: "PAY_INTENT",
          title: "Someone signalled willingness to pay!",
          body: (pData.title as string) ?? "",
          link: `/projects/${input.projectId}`,
        }, db));
      }
    } else {
      const existing = intentSnap.data() as Omit<PayIntentRecord, "id">;
      record = { id: docId, ...existing, priceWillingness, note, updatedAt: now };
      tx.update(intentRef, { priceWillingness, note, updatedAt: now });
      tx.update(projectRef, { validationScore: total, scoreUpdatedAt: now });
    }
  });

  return record!;
}

export async function clearPayIntent(
  projectId: string,
  userId: string,
  db: Firestore
): Promise<boolean> {
  const docId = payIntentDocId(projectId, userId);
  const intentRef = db.collection("payIntents").doc(docId);
  const projectRef = db.collection("projects").doc(projectId);

  await db.runTransaction(async (tx) => {
    const intentSnap = await tx.get(intentRef);
    if (!intentSnap.exists) return;

    const projectSnap = await tx.get(projectRef);
    if (!projectSnap.exists) return;
    const pData = projectSnap.data()!;

    let voteCount = 0;
    const ideaId = (pData.ideaId as string) ?? null;
    if (ideaId) {
      const ideaSnap = await tx.get(db.collection("ideas").doc(ideaId));
      if (ideaSnap.exists) voteCount = (ideaSnap.data()!.voteCount as number) ?? 0;
    }
    const problemSnap = await tx.get(db.collection("problems").doc(pData.problemId as string));
    const commentCount = problemSnap.exists ? ((problemSnap.data()!.commentCount as number) ?? 0) : 0;

    const newPayIntentCount = Math.max(0, ((pData.payIntentCount as number) ?? 0) - 1);
    const { total } = computeScore({
      voteCount,
      waitlistCount: (pData.waitlistCount as number) ?? 0,
      followerCount: (pData.followerCount as number) ?? 0,
      commentCount,
      payIntentCount: newPayIntentCount,
    });

    const now = new Date().toISOString();
    tx.delete(intentRef);
    tx.update(projectRef, { payIntentCount: FieldValue.increment(-1), validationScore: total, scoreUpdatedAt: now });
  });

  return true;
}

export async function getMyPayIntents(userId: string, db: Firestore): Promise<PayIntentRecord[]> {
  const snap = await db
    .collection("payIntents")
    .where("userId", "==", userId)
    .orderBy("createdAt", "desc")
    .get();
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PayIntentRecord, "id">) }));
}

export async function getProjectPayIntents(
  projectId: string,
  viewerId: string,
  builderId: string,
  db: Firestore,
  limit = 50,
  offset = 0
): Promise<PayIntentRecord[]> {
  if (viewerId !== builderId) return [];
  const snap = await db
    .collection("payIntents")
    .where("projectId", "==", projectId)
    .orderBy("createdAt", "desc")
    .limit(limit)
    .offset(offset)
    .get();
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PayIntentRecord, "id">) }));
}

export async function getMyPayIntent(
  projectId: string,
  userId: string,
  db: Firestore
): Promise<PayIntentRecord | null> {
  const snap = await db.collection("payIntents").doc(payIntentDocId(projectId, userId)).get();
  if (!snap.exists) return null;
  return { id: snap.id, ...(snap.data() as Omit<PayIntentRecord, "id">) };
}
