import { FieldValue, Firestore } from "firebase-admin/firestore";
import { inBackground } from "../../lib/background.js";
import { GraphQLError } from "graphql";
import { IdeaRecord, ProblemRecord, UserRecord } from "../types.js";
import { getUserById } from "./users.js";
import { getProject } from "./projects.js";
import { containsBlockedContent } from "../../lib/moderation.js";
import { recomputeProjectScoreAsync } from "../lib/validationScore.js";
import { createNotification } from "./notifications.js";

export type IdeaGQL = IdeaRecord & {
  hasVoted: boolean;
  isBestIdea: boolean;
  isClaimed: boolean;
  author: () => Promise<UserRecord | null>;
  project: () => Promise<unknown>;
};

export async function listIdeas(
  problemId: string,
  viewerId: string | null,
  db: Firestore | null
): Promise<IdeaGQL[]> {
  if (!db) return [];

  const [ideasSnap, problemDoc] = await Promise.all([
    db.collection("ideas")
      .where("problemId", "==", problemId)
      .orderBy("voteCount", "desc")
      .orderBy("createdAt", "asc")
      .get(),
    db.collection("problems").doc(problemId).get()
  ]);

  const bestIdeaId: string | null = problemDoc.exists
    ? (problemDoc.data()?.bestIdeaId ?? null)
    : null;

  const ideas: IdeaRecord[] = ideasSnap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<IdeaRecord, "id">)
  }));

  let votedIds = new Set<string>();
  if (viewerId && ideas.length > 0) {
    const voteRefs = ideas.map((idea) =>
      db.collection("ideaVotes").doc(`${idea.id}_${viewerId}`)
    );
    const voteDocs = await db.getAll(...voteRefs);
    voteDocs.forEach((d, i) => {
      if (d.exists) votedIds.add(ideas[i].id);
    });
  }

  const shaped: IdeaGQL[] = ideas.map((idea) => ({
    ...idea,
    projectId: idea.projectId ?? null,
    hasVoted: votedIds.has(idea.id),
    isBestIdea: bestIdeaId === idea.id,
    isClaimed: idea.projectId != null,
    author: () => getUserById(idea.userId, db),
    project: () => idea.projectId ? getProject(idea.projectId, viewerId, db) : Promise.resolve(null),
  }));

  shaped.sort((a, b) => {
    if (a.isBestIdea && !b.isBestIdea) return -1;
    if (!a.isBestIdea && b.isBestIdea) return 1;
    return 0;
  });

  return shaped;
}

export async function getIdea(
  id: string,
  viewerId: string | null,
  db: Firestore | null
): Promise<IdeaGQL | null> {
  if (!db) return null;

  const doc = await db.collection("ideas").doc(id).get();
  if (!doc.exists) return null;

  const record: IdeaRecord = { id: doc.id, ...(doc.data() as Omit<IdeaRecord, "id">) };

  const [problemDoc, voteDoc] = await Promise.all([
    db.collection("problems").doc(record.problemId).get(),
    viewerId
      ? db.collection("ideaVotes").doc(`${id}_${viewerId}`).get()
      : Promise.resolve(null)
  ]);

  const bestIdeaId: string | null = problemDoc.exists
    ? (problemDoc.data()?.bestIdeaId ?? null)
    : null;

  return {
    ...record,
    projectId: record.projectId ?? null,
    hasVoted: voteDoc?.exists ?? false,
    isBestIdea: bestIdeaId === id,
    isClaimed: record.projectId != null,
    author: () => getUserById(record.userId, db),
    project: () => record.projectId ? getProject(record.projectId, viewerId, db) : Promise.resolve(null),
  };
}

export async function createIdea(
  input: { problemId: string; title: string; description: string; link?: string },
  userId: string,
  db: Firestore
): Promise<IdeaGQL> {
  const title = input.title.trim();
  const description = input.description.trim();
  const link = input.link?.trim() ?? null;

  if (title.length < 5 || title.length > 120) {
    throw new GraphQLError("Title must be 5–120 characters", {
      extensions: { code: "BAD_USER_INPUT" }
    });
  }
  if (description.length < 20 || description.length > 2000) {
    throw new GraphQLError("Description must be 20–2000 characters", {
      extensions: { code: "BAD_USER_INPUT" }
    });
  }
  if (containsBlockedContent(title) || containsBlockedContent(description)) {
    throw new GraphQLError("Content violates community guidelines.", { extensions: { code: "BAD_USER_INPUT" } });
  }

  if (link !== null && !/^https?:\/\//.test(link)) {
    throw new GraphQLError("Link must start with http:// or https://", {
      extensions: { code: "BAD_USER_INPUT" }
    });
  }

  const problemRef = db.collection("problems").doc(input.problemId);
  const problemDoc = await problemRef.get();
  if (!problemDoc.exists) {
    throw new GraphQLError("Problem not found", { extensions: { code: "NOT_FOUND" } });
  }

  const ideaId = crypto.randomUUID();
  const createdAt = new Date().toISOString();

  const record: IdeaRecord = {
    id: ideaId,
    problemId: input.problemId,
    userId,
    title,
    description,
    link,
    voteCount: 0,
    projectId: null,
    createdAt,
  };

  await db.runTransaction(async (tx) => {
    tx.set(db.collection("ideas").doc(ideaId), record);
    tx.update(problemRef, { ideaCount: FieldValue.increment(1) });
  });

  const problemOwnerId = (problemDoc.data() as { userId: string }).userId;
  if (problemOwnerId !== userId) {
    inBackground(createNotification({
      userId: problemOwnerId,
      type: "IDEA_POSTED",
      title: "New idea on your problem",
      body: title,
      link: `/problems/${input.problemId}`,
    }, db));
  }

  return {
    ...record,
    hasVoted: false,
    isBestIdea: false,
    isClaimed: false,
    author: () => getUserById(userId, db),
    project: () => Promise.resolve(null),
  };
}

export async function toggleIdeaVote(
  ideaId: string,
  userId: string,
  db: Firestore
): Promise<IdeaGQL> {
  const ideaRef = db.collection("ideas").doc(ideaId);
  const voteRef = db.collection("ideaVotes").doc(`${ideaId}_${userId}`);

  let hasVoted = false;
  let updatedRecord: IdeaRecord | null = null;

  await db.runTransaction(async (tx) => {
    const [ideaDoc, voteDoc] = await Promise.all([tx.get(ideaRef), tx.get(voteRef)]);

    if (!ideaDoc.exists) {
      throw new GraphQLError("Idea not found", { extensions: { code: "NOT_FOUND" } });
    }

    const data = ideaDoc.data() as Omit<IdeaRecord, "id">;

    if (voteDoc.exists) {
      tx.delete(voteRef);
      tx.update(ideaRef, { voteCount: FieldValue.increment(-1) });
      hasVoted = false;
      updatedRecord = { id: ideaId, ...data, voteCount: data.voteCount - 1 };
    } else {
      tx.set(voteRef, { ideaId, userId, createdAt: new Date().toISOString() });
      tx.update(ideaRef, { voteCount: FieldValue.increment(1) });
      hasVoted = true;
      updatedRecord = { id: ideaId, ...data, voteCount: data.voteCount + 1 };
    }
  });

  const rec = updatedRecord!;

  if (rec.projectId) {
    inBackground(recomputeProjectScoreAsync(rec.projectId, db));
  }

  if (hasVoted && rec.userId !== userId) {
    inBackground(createNotification({
      userId: rec.userId,
      type: "IDEA_VOTED",
      title: "Someone voted on your idea",
      body: rec.title,
      link: `/problems/${rec.problemId}`,
    }, db));
  }

  const problemDoc = await db.collection("problems").doc(rec.problemId).get();
  const bestIdeaId: string | null = problemDoc.exists
    ? (problemDoc.data()?.bestIdeaId ?? null)
    : null;

  return {
    ...rec,
    projectId: rec.projectId ?? null,
    hasVoted,
    isBestIdea: bestIdeaId === ideaId,
    isClaimed: rec.projectId != null,
    author: () => getUserById(rec.userId, db),
    project: () => rec.projectId ? getProject(rec.projectId, userId, db) : Promise.resolve(null),
  };
}

export async function markBestIdea(
  problemId: string,
  ideaId: string | null,
  requesterId: string,
  db: Firestore
): Promise<ProblemRecord> {
  const problemRef = db.collection("problems").doc(problemId);
  const problemDoc = await problemRef.get();

  if (!problemDoc.exists) {
    throw new GraphQLError("Problem not found", { extensions: { code: "NOT_FOUND" } });
  }

  const data = problemDoc.data() as Omit<ProblemRecord, "id">;

  if (data.userId !== requesterId) {
    throw new GraphQLError("Only the problem author can mark best idea", {
      extensions: { code: "FORBIDDEN" }
    });
  }

  let ideaAuthorId: string | null = null;
  if (ideaId !== null) {
    const ideaDoc = await db.collection("ideas").doc(ideaId).get();
    if (!ideaDoc.exists || ideaDoc.data()?.problemId !== problemId) {
      throw new GraphQLError("Idea not found for this problem", {
        extensions: { code: "NOT_FOUND" }
      });
    }
    ideaAuthorId = (ideaDoc.data() as { userId: string }).userId;
  }

  await problemRef.update({ bestIdeaId: ideaId });

  if (ideaId !== null && ideaAuthorId && ideaAuthorId !== requesterId) {
    inBackground(createNotification({
      userId: ideaAuthorId,
      type: "BEST_IDEA",
      title: "Your idea was marked as the best!",
      body: data.title,
      link: `/problems/${problemId}`,
    }, db));
  }

  return {
    id: problemId,
    ...data,
    bestIdeaId: ideaId,
    ideaCount: data.ideaCount ?? 0
  };
}
