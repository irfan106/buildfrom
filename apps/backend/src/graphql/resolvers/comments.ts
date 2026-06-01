import { FieldValue, Firestore } from "firebase-admin/firestore";
import { CommentRecord, ReactionCount, UserRecord } from "../types.js";
import { getUserById } from "./users.js";
import { recomputeProjectScoreAsync } from "../lib/validationScore.js";
import { createNotification } from "./notifications.js";
import { getReactionsForComment } from "./commentReactions.js";

type CommentGQL = CommentRecord & {
  author: () => Promise<UserRecord | null>;
  mentions: () => Promise<(UserRecord | null)[]>;
  reactions: () => Promise<ReactionCount[]>;
};

export async function getComments(
  problemId: string,
  db: Firestore | null,
  viewerId: string | null = null
): Promise<CommentGQL[]> {
  if (!db) return [];

  const snapshot = await db
    .collection("comments")
    .where("problemId", "==", problemId)
    .orderBy("createdAt", "asc")
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data() as Omit<CommentRecord, "id">;
    const record: CommentRecord = { id: doc.id, ...data };
    return {
      ...record,
      mentionedUserIds: record.mentionedUserIds ?? [],
      author: () => getUserById(record.userId, db),
      mentions: () => Promise.all((record.mentionedUserIds ?? []).map((uid) => getUserById(uid, db))),
      reactions: () => getReactionsForComment(record.id, viewerId, db),
    };
  });
}

export async function addComment(
  problemId: string,
  text: string,
  parentId: string | null,
  userId: string,
  db: Firestore,
  mentionedUserIds: string[] = []
): Promise<CommentGQL> {
  const commentId = crypto.randomUUID();
  const createdAt = new Date().toISOString();
  const uniqueMentions = [...new Set(mentionedUserIds.filter((id) => id !== userId))];

  const comment: CommentRecord = {
    id: commentId,
    problemId,
    userId,
    text,
    parentId,
    mentionedUserIds: uniqueMentions,
    createdAt
  };

  const commentRef = db.collection("comments").doc(commentId);
  const problemRef = db.collection("problems").doc(problemId);

  await db.runTransaction(async (tx) => {
    tx.set(commentRef, comment);
    tx.update(problemRef, { commentCount: FieldValue.increment(1) });
  });

  db.collection("projects")
    .where("problemId", "==", problemId)
    .get()
    .then((snap) => {
      for (const doc of snap.docs) {
        recomputeProjectScoreAsync(doc.id, db).catch(() => {});
      }
    })
    .catch(() => {});

  if (parentId) {
    // Notify parent comment author on reply
    db.collection("comments").doc(parentId).get().then((parentDoc) => {
      if (!parentDoc.exists) return;
      const parentAuthorId = (parentDoc.data() as CommentRecord).userId;
      if (parentAuthorId === userId) return;
      return createNotification({
        userId: parentAuthorId,
        type: "REPLY",
        title: "New reply to your comment",
        body: text.slice(0, 120),
        link: `/problems/${problemId}`,
      }, db);
    }).catch(() => {});
  } else {
    // Notify problem owner on top-level comment
    db.collection("problems").doc(problemId).get().then((problemDoc) => {
      if (!problemDoc.exists) return;
      const problemOwnerId = (problemDoc.data() as { userId: string }).userId;
      if (problemOwnerId === userId) return;
      return createNotification({
        userId: problemOwnerId,
        type: "COMMENT",
        title: "New comment on your problem",
        body: text.slice(0, 120),
        link: `/problems/${problemId}`,
      }, db);
    }).catch(() => {});
  }

  // Fire mention notifications (fire-and-forget)
  if (uniqueMentions.length > 0) {
    const mentionLink = `/problems/${problemId}`;
    for (const mentionedId of uniqueMentions) {
      createNotification({
        userId: mentionedId,
        type: "MENTION",
        title: "You were mentioned in a comment",
        body: text.slice(0, 120),
        link: mentionLink,
      }, db).catch(() => {});
    }
  }

  return {
    ...comment,
    author: () => getUserById(userId, db),
    mentions: () => Promise.all(uniqueMentions.map((uid) => getUserById(uid, db))),
    reactions: () => getReactionsForComment(commentId, userId, db),
  };
}
