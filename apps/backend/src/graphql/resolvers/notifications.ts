import { Firestore } from "firebase-admin/firestore";

export type NotificationType =
  | "COMMENT"
  | "REPLY"
  | "JOIN_REQUEST"
  | "JOIN_ACCEPTED"
  | "JOIN_REJECTED"
  | "IDEA_VOTED"
  | "IDEA_POSTED"
  | "BEST_IDEA"
  | "PROJECT_FOLLOWED"
  | "PROJECT_UPDATE"
  | "WAITLIST_JOINED"
  | "PAY_INTENT"
  | "PROBLEM_VOTED"
  | "MENTION";

export type NotificationRecord = {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  body: string;
  link: string | null;
  readAt: string | null;
  createdAt: string;
};

export async function getMyNotifications(
  userId: string,
  limit: number = 20,
  db: Firestore
): Promise<NotificationRecord[]> {
  const snap = await db
    .collection("notifications")
    .where("userId", "==", userId)
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();
  return snap.docs.map((d) => ({ id: d.id, ...d.data() } as NotificationRecord));
}

export async function getUnreadCount(userId: string, db: Firestore): Promise<number> {
  const snap = await db
    .collection("notifications")
    .where("userId", "==", userId)
    .where("readAt", "==", null)
    .count()
    .get();
  return snap.data().count;
}

export async function markNotificationRead(id: string, userId: string, db: Firestore): Promise<NotificationRecord> {
  const ref = db.collection("notifications").doc(id);
  const doc = await ref.get();
  if (!doc.exists || doc.data()?.userId !== userId) {
    throw new Error("Notification not found");
  }
  await ref.update({ readAt: new Date().toISOString() });
  return { id, ...doc.data(), readAt: new Date().toISOString() } as NotificationRecord;
}

export async function markAllNotificationsRead(userId: string, db: Firestore): Promise<boolean> {
  const snap = await db
    .collection("notifications")
    .where("userId", "==", userId)
    .where("readAt", "==", null)
    .get();
  const batch = db.batch();
  const now = new Date().toISOString();
  snap.docs.forEach((d) => batch.update(d.ref, { readAt: now }));
  await batch.commit();
  return true;
}

export async function createNotification(
  input: Omit<NotificationRecord, "id" | "readAt" | "createdAt">,
  db: Firestore
): Promise<void> {
  await db.collection("notifications").add({
    ...input,
    readAt: null,
    createdAt: new Date().toISOString(),
  });
}
