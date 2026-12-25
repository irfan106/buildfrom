import { Firestore, FieldValue } from "firebase-admin/firestore";
import { inBackground } from "../../lib/background.js";
import { GraphQLError } from "graphql";
import { WaitlistEntryRecord, WaitlistSource } from "../types.js";
import { computeScore } from "../lib/validationScore.js";
import { createNotification } from "./notifications.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BLOCKED_DOMAINS = new Set([
  "example.com", "test.com", "mailinator.com",
  "guerrillamail.com", "yopmail.com", "tempmail.com", "throwam.com",
]);

function waitlistDocId(projectId: string, viewerUserId: string | null, email: string): string {
  return `${projectId}_${viewerUserId ?? email.toLowerCase().trim()}`;
}

function validateEmail(email: string): string {
  const e = email.toLowerCase().trim();
  if (!EMAIL_RE.test(e) || e.length > 320) {
    throw new GraphQLError("Invalid email address", { extensions: { code: "BAD_USER_INPUT" } });
  }
  const domain = e.split("@")[1];
  if (BLOCKED_DOMAINS.has(domain)) {
    throw new GraphQLError("Disposable email addresses are not allowed", { extensions: { code: "BAD_USER_INPUT" } });
  }
  return e;
}

export async function joinWaitlist(
  input: { projectId: string; email: string; source?: WaitlistSource },
  viewerUserId: string | null,
  db: Firestore
): Promise<WaitlistEntryRecord> {
  const email = validateEmail(input.email);
  const source: WaitlistSource = input.source ?? "PROJECT_PAGE";
  const docId = waitlistDocId(input.projectId, viewerUserId, email);
  const entryRef = db.collection("waitlistEntries").doc(docId);
  const projectRef = db.collection("projects").doc(input.projectId);

  let entry: WaitlistEntryRecord | null = null;

  await db.runTransaction(async (tx) => {
    const projectSnap = await tx.get(projectRef);
    if (!projectSnap.exists) {
      throw new GraphQLError("Project not found", { extensions: { code: "NOT_FOUND" } });
    }
    const pData = projectSnap.data()!;

    const entrySnap = await tx.get(entryRef);
    if (entrySnap.exists) {
      entry = { id: docId, ...(entrySnap.data() as Omit<WaitlistEntryRecord, "id">) };
      return;
    }

    let voteCount = 0;
    const ideaId = (pData.ideaId as string) ?? null;
    if (ideaId) {
      const ideaSnap = await tx.get(db.collection("ideas").doc(ideaId));
      if (ideaSnap.exists) voteCount = (ideaSnap.data()!.voteCount as number) ?? 0;
    }
    const problemSnap = await tx.get(db.collection("problems").doc(pData.problemId as string));
    const commentCount = problemSnap.exists ? ((problemSnap.data()!.commentCount as number) ?? 0) : 0;

    const newWaitlistCount = ((pData.waitlistCount as number) ?? 0) + 1;
    const { total } = computeScore({
      voteCount,
      waitlistCount: newWaitlistCount,
      followerCount: (pData.followerCount as number) ?? 0,
      commentCount,
      payIntentCount: (pData.payIntentCount as number) ?? 0,
    });

    const now = new Date().toISOString();
    const record: Omit<WaitlistEntryRecord, "id"> = {
      projectId: input.projectId,
      email,
      userId: viewerUserId,
      isVerified: false,
      source,
      createdAt: now,
    };
    tx.set(entryRef, record);
    tx.update(projectRef, {
      waitlistCount: FieldValue.increment(1),
      validationScore: total,
      scoreUpdatedAt: now,
    });
    entry = { id: docId, ...record };
  });

  // Notify builder when a new (not duplicate) entry was created
  if (entry && (entry as WaitlistEntryRecord).createdAt) {
    inBackground(projectRef.get().then((doc) => {
      if (!doc.exists) return;
      const pData = doc.data()!;
      const builderId = pData.builderId as string;
      if (builderId === viewerUserId) return;
      return createNotification({
        userId: builderId,
        type: "WAITLIST_JOINED",
        title: "Someone joined your waitlist",
        body: (pData.title as string) ?? "",
        link: `/projects/${input.projectId}`,
      }, db);
    }));
  }

  return entry!;
}

export async function leaveWaitlist(
  projectId: string,
  viewerUserId: string,
  db: Firestore
): Promise<boolean> {
  const docId = `${projectId}_${viewerUserId}`;
  const entryRef = db.collection("waitlistEntries").doc(docId);
  const projectRef = db.collection("projects").doc(projectId);

  await db.runTransaction(async (tx) => {
    const entrySnap = await tx.get(entryRef);
    if (!entrySnap.exists) return;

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

    const newWaitlistCount = Math.max(0, ((pData.waitlistCount as number) ?? 0) - 1);
    const { total } = computeScore({
      voteCount,
      waitlistCount: newWaitlistCount,
      followerCount: (pData.followerCount as number) ?? 0,
      commentCount,
      payIntentCount: (pData.payIntentCount as number) ?? 0,
    });

    const now = new Date().toISOString();
    tx.delete(entryRef);
    tx.update(projectRef, {
      waitlistCount: FieldValue.increment(-1),
      validationScore: total,
      scoreUpdatedAt: now,
    });
  });

  return true;
}

export async function isOnWaitlist(
  projectId: string,
  viewerUserId: string,
  db: Firestore
): Promise<boolean> {
  const docId = `${projectId}_${viewerUserId}`;
  const snap = await db.collection("waitlistEntries").doc(docId).get();
  return snap.exists;
}

export async function getMyWaitlistEntries(
  userId: string,
  db: Firestore
): Promise<WaitlistEntryRecord[]> {
  const snap = await db
    .collection("waitlistEntries")
    .where("userId", "==", userId)
    .orderBy("createdAt", "desc")
    .get();
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WaitlistEntryRecord, "id">) }));
}

export async function getProjectWaitlist(
  projectId: string,
  viewerId: string,
  builderId: string,
  db: Firestore,
  limit = 50,
  offset = 0
): Promise<WaitlistEntryRecord[]> {
  if (viewerId !== builderId) return [];
  const snap = await db
    .collection("waitlistEntries")
    .where("projectId", "==", projectId)
    .orderBy("createdAt", "desc")
    .limit(limit)
    .offset(offset)
    .get();
  return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WaitlistEntryRecord, "id">) }));
}
