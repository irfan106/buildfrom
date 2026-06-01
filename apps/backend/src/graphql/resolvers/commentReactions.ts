import { Firestore } from "firebase-admin/firestore";
import { ReactionCount } from "../types.js";

const ALLOWED_EMOJIS = new Set(["👍", "🔥", "💡", "❤️"]);
const EMOJI_ORDER = ["👍", "🔥", "💡", "❤️"];

export async function getReactionsForComment(
  commentId: string,
  viewerId: string | null,
  db: Firestore
): Promise<ReactionCount[]> {
  const snap = await db
    .collection("commentReactions")
    .where("commentId", "==", commentId)
    .get();

  const counts = new Map<string, { count: number; hasReacted: boolean }>();
  for (const doc of snap.docs) {
    const { emoji, userId } = doc.data() as { emoji: string; userId: string };
    if (!ALLOWED_EMOJIS.has(emoji)) continue;
    if (!counts.has(emoji)) counts.set(emoji, { count: 0, hasReacted: false });
    const entry = counts.get(emoji)!;
    entry.count++;
    if (userId === viewerId) entry.hasReacted = true;
  }

  return EMOJI_ORDER
    .filter((e) => counts.has(e))
    .map((e) => ({ emoji: e, count: counts.get(e)!.count, hasReacted: counts.get(e)!.hasReacted }));
}

export async function toggleReaction(
  commentId: string,
  userId: string,
  emoji: string,
  db: Firestore
): Promise<ReactionCount[]> {
  if (!ALLOWED_EMOJIS.has(emoji)) throw new Error("Invalid emoji");

  // Doc ID encodes the unique (commentId, userId, emoji) triple
  const safeEmoji = Buffer.from(emoji).toString("hex");
  const docId = `${commentId}_${userId}_${safeEmoji}`;
  const ref = db.collection("commentReactions").doc(docId);
  const existing = await ref.get();

  if (existing.exists) {
    await ref.delete();
  } else {
    await ref.set({ commentId, userId, emoji, createdAt: new Date().toISOString() });
  }

  return getReactionsForComment(commentId, userId, db);
}
