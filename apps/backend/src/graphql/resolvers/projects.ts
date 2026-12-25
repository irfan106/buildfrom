import { normalizeTags } from "../../lib/tags.js";
import { Firestore } from "firebase-admin/firestore";
import { GraphQLError } from "graphql";
import { ProjectRecord, ProjectStatus, IdeaRecord, ProblemRecord, JoinRequestRecord } from "../types.js";
import { clampLimit, clampOffset } from "../../lib/limits.js";
import { getUserById } from "./users.js";
import { getIdea } from "./ideas.js";
import { isFollowing, listProjectFollowerIds } from "./projectFollowers.js";
import { listProjectUpdates } from "./projectUpdates.js";
import { isOnWaitlist as checkIsOnWaitlist, getProjectWaitlist } from "./waitlist.js";
import { getMyPayIntent, getProjectPayIntents } from "./payIntents.js";
import { docToProblem, toProblemGQL } from "./problems.js";
import { computeScore } from "../lib/validationScore.js";

export type ProjectGQL = Omit<ProjectRecord, "validationScore"> & {
  validationScore: () => Promise<number>;
  isBuilder: boolean;
  isCollaborator: boolean;
  isFollowing: boolean | (() => Promise<boolean>);
  isOnWaitlist: boolean | (() => Promise<boolean>);
  myPayIntent: null | (() => Promise<unknown | null>);
  scoreBreakdown: () => Promise<unknown>;
  problem: () => Promise<unknown>;
  idea: () => Promise<unknown>;
  builder: () => ReturnType<typeof getUserById>;
  collaborators: () => Promise<unknown[]>;
  pendingJoinRequests: () => Promise<unknown[]>;
  myJoinRequest: () => Promise<unknown | null>;
  updates: () => Promise<unknown[]>;
  projectFollowers: (args: { limit?: number; offset?: number }) => Promise<unknown[]>;
  waitlistEntries: (args: { limit?: number; offset?: number }) => Promise<unknown[]>;
  payIntents: (args: { limit?: number; offset?: number }) => Promise<unknown[]>;
};

function shapeJoinRequest(
  data: JoinRequestRecord,
  viewerId: string | null,
  db: Firestore
) {
  return {
    ...data,
    user: () => getUserById(data.userId, db),
    project: () => getProject(data.projectId, viewerId, db),
  };
}

export function docToProject(id: string, data: Record<string, unknown>): ProjectRecord {
  return {
    id,
    problemId: data.problemId as string,
    ideaId: data.ideaId as string,
    builderId: data.builderId as string,
    status: data.status as ProjectRecord["status"],
    title: data.title as string,
    description: data.description as string,
    tags: normalizeTags(data.tags as string[] | undefined),
    collaboratorIds: (data.collaboratorIds as string[]) ?? [],
    followerCount: (data.followerCount as number) ?? 0,
    updateCount: (data.updateCount as number) ?? 0,
    lastUpdateAt: (data.lastUpdateAt as string | null) ?? null,
    waitlistCount: (data.waitlistCount as number) ?? 0,
    payIntentCount: (data.payIntentCount as number) ?? 0,
    validationScore: (data.validationScore as number) ?? 0,
    scoreUpdatedAt: (data.scoreUpdatedAt as string | null) ?? null,
    createdAt: data.createdAt as string,
    updatedAt: data.updatedAt as string,
  };
}

/** The stored score goes stale when votes or comments change, so anything shown is worked out from live counts. */
async function scoreProject(record: ProjectRecord, db: Firestore) {
  const [ideaSnap, problemSnap] = await Promise.all([
    record.ideaId ? db.collection("ideas").doc(record.ideaId).get() : null,
    record.problemId ? db.collection("problems").doc(record.problemId).get() : null,
  ]);
  const inputs = {
    voteCount: (ideaSnap?.data()?.voteCount as number | undefined) ?? 0,
    waitlistCount: record.waitlistCount,
    followerCount: record.followerCount,
    commentCount: (problemSnap?.data()?.commentCount as number | undefined) ?? 0,
    payIntentCount: record.payIntentCount,
  };
  return { ...computeScore(inputs), inputs };
}

export function toProjectGQL(
  record: ProjectRecord,
  viewerId: string | null,
  db: Firestore,
  knownScore?: ReturnType<typeof scoreProject>
): ProjectGQL {
  let scoring = knownScore;
  const score = () => (scoring ??= scoreProject(record, db));
  const isBuilderFlag = viewerId === record.builderId;
  const isCollaborator = record.collaboratorIds.includes(viewerId ?? "");

  return {
    ...record,
    isBuilder: isBuilderFlag,
    isCollaborator,
    isFollowing: viewerId ? () => isFollowing(record.id, viewerId, db) : false,
    isOnWaitlist: viewerId ? () => checkIsOnWaitlist(record.id, viewerId, db) : false,
    myPayIntent: viewerId
      ? () => getMyPayIntent(record.id, viewerId, db).then((intent) =>
          intent ? { ...intent, user: () => getUserById(intent.userId, db) } : null
        )
      : null,
    validationScore: async () => (await score()).total,
    scoreBreakdown: score,
    problem: async () => {
      const doc = await db.collection("problems").doc(record.problemId).get();
      return doc.exists ? toProblemGQL(docToProblem(doc), viewerId, db) : null;
    },
    idea: () => getIdea(record.ideaId, viewerId, db),
    builder: () => getUserById(record.builderId, db),
    collaborators: () =>
      Promise.all(record.collaboratorIds.map((uid) => getUserById(uid, db))),
    pendingJoinRequests: async () => {
      if (!isBuilderFlag) return [];
      const snap = await db
        .collection("joinRequests")
        .where("projectId", "==", record.id)
        .where("status", "==", "PENDING")
        .orderBy("createdAt", "asc")
        .get();
      return snap.docs.map((d) => {
        const jr: JoinRequestRecord = { id: d.id, ...(d.data() as Omit<JoinRequestRecord, "id">) };
        return shapeJoinRequest(jr, viewerId, db);
      });
    },
    myJoinRequest: async () => {
      if (!viewerId) return null;
      const doc = await db.collection("joinRequests").doc(`${record.id}_${viewerId}`).get();
      if (!doc.exists) return null;
      const jr: JoinRequestRecord = { id: doc.id, ...(doc.data() as Omit<JoinRequestRecord, "id">) };
      return shapeJoinRequest(jr, viewerId, db);
    },
    updates: async ({ limit = 20, offset = 0 }: { limit?: number; offset?: number } = {}) => {
      const ups = await listProjectUpdates(record.id, clampLimit(limit, 50), clampOffset(offset), db);
      return ups.map((u) => ({
        ...u,
        author: () => getUserById(u.authorId, db),
        project: () => Promise.resolve(null),
      }));
    },
    projectFollowers: ({ limit = 20, offset = 0 }: { limit?: number; offset?: number }) =>
      listProjectFollowerIds(record.id, clampLimit(limit, 50), clampOffset(offset), db).then((ids) =>
        Promise.all(ids.map((uid) => getUserById(uid, db)))
      ),
    waitlistEntries: ({ limit = 50, offset = 0 }: { limit?: number; offset?: number } = {}) =>
      viewerId ? getProjectWaitlist(record.id, viewerId, record.builderId, db, clampLimit(limit, 200, 50), clampOffset(offset)) : Promise.resolve([]),
    payIntents: async ({ limit = 50, offset = 0 }: { limit?: number; offset?: number } = {}) => {
      if (!viewerId) return [];
      const intents = await getProjectPayIntents(record.id, viewerId, record.builderId, db, clampLimit(limit, 200, 50), clampOffset(offset));
      return intents.map((i) => ({ ...i, user: () => getUserById(i.userId, db) }));
    },
  };
}

export async function getProject(
  id: string,
  viewerId: string | null,
  db: Firestore | null
): Promise<ProjectGQL | null> {
  if (!db) return null;
  const doc = await db.collection("projects").doc(id).get();
  if (!doc.exists) return null;
  return toProjectGQL(docToProject(doc.id, doc.data()!), viewerId, db);
}

export async function claimIdea(
  ideaId: string,
  userId: string,
  db: Firestore
): Promise<ProjectGQL> {
  const ideaRef = db.collection("ideas").doc(ideaId);
  let project: ProjectRecord | null = null;

  await db.runTransaction(async (tx) => {
    const ideaDoc = await tx.get(ideaRef);
    if (!ideaDoc.exists) {
      throw new GraphQLError("Idea not found", { extensions: { code: "NOT_FOUND" } });
    }
    const ideaData = ideaDoc.data() as Omit<IdeaRecord, "id">;
    if (ideaData.projectId != null) {
      throw new GraphQLError("This idea has already been claimed", { extensions: { code: "BAD_USER_INPUT" } });
    }

    const now = new Date().toISOString();
    const projectId = crypto.randomUUID();

    const problemDoc = await tx.get(db.collection("problems").doc(ideaData.problemId));
    const problemTags: string[] = problemDoc.exists
      ? ((problemDoc.data()!.tags as string[]) ?? [])
      : [];

    project = {
      id: projectId,
      problemId: ideaData.problemId,
      ideaId,
      builderId: userId,
      status: "ACTIVE",
      title: ideaData.title,
      description: ideaData.description,
      tags: problemTags,
      collaboratorIds: [],
      followerCount: 0,
      updateCount: 0,
      lastUpdateAt: null,
      waitlistCount: 0,
      payIntentCount: 0,
      validationScore: 0,
      scoreUpdatedAt: null,
      createdAt: now,
      updatedAt: now,
    };

    tx.set(db.collection("projects").doc(projectId), project);
    tx.update(ideaRef, { projectId });
  });

  return toProjectGQL(project!, userId, db);
}

export async function listProjectsByBuilder(
  builderId: string,
  viewerId: string | null,
  db: Firestore
): Promise<ProjectGQL[]> {
  const snap = await db
    .collection("projects")
    .where("builderId", "==", builderId)
    .orderBy("createdAt", "desc")
    .get();
  return snap.docs.map((d) => toProjectGQL(docToProject(d.id, d.data()!), viewerId, db));
}

export function listMyProjects(userId: string, db: Firestore): Promise<ProjectGQL[]> {
  return listProjectsByBuilder(userId, userId, db);
}

export async function listMyCollaborations(
  userId: string,
  db: Firestore
): Promise<ProjectGQL[]> {
  const snap = await db
    .collection("projects")
    .where("collaboratorIds", "array-contains", userId)
    .orderBy("createdAt", "desc")
    .get();
  return snap.docs.map((d) => toProjectGQL(docToProject(d.id, d.data()!), userId, db));
}

export async function listProjectsByProblem(
  problemId: string,
  viewerId: string | null,
  db: Firestore
): Promise<ProjectGQL[]> {
  const snap = await db
    .collection("projects")
    .where("problemId", "==", problemId)
    .orderBy("createdAt", "desc")
    .get();
  return snap.docs.map((d) => toProjectGQL(docToProject(d.id, d.data()!), viewerId, db));
}

export async function listProjectsByIds(
  ids: string[],
  viewerId: string | null,
  db: Firestore
): Promise<ProjectGQL[]> {
  if (ids.length === 0) return [];
  const docs = await Promise.all(ids.map((id) => db.collection("projects").doc(id).get()));
  return docs
    .filter((d) => d.exists)
    .map((d) => toProjectGQL(docToProject(d.id, d.data()!), viewerId, db));
}

export async function updateProject(
  projectId: string,
  input: { title?: string; description?: string; status?: ProjectStatus; tags?: string[] },
  userId: string,
  db: Firestore
): Promise<ProjectGQL> {
  const ref = db.collection("projects").doc(projectId);
  const doc = await ref.get();
  if (!doc.exists) {
    throw new GraphQLError("Project not found", { extensions: { code: "NOT_FOUND" } });
  }
  const record = docToProject(doc.id, doc.data()!);
  if (record.builderId !== userId) {
    throw new GraphQLError("Only the project builder can update this project", { extensions: { code: "FORBIDDEN" } });
  }

  const updates: Partial<ProjectRecord> & { updatedAt: string } = { updatedAt: new Date().toISOString() };

  if (input.title !== undefined) {
    const title = input.title.trim();
    if (title.length < 5 || title.length > 120) {
      throw new GraphQLError("Title must be 5–120 characters", { extensions: { code: "BAD_USER_INPUT" } });
    }
    updates.title = title;
  }
  if (input.description !== undefined) {
    const desc = input.description.trim();
    if (desc.length < 20 || desc.length > 2000) {
      throw new GraphQLError("Description must be 20–2000 characters", { extensions: { code: "BAD_USER_INPUT" } });
    }
    updates.description = desc;
  }
  if (input.status !== undefined) {
    updates.status = input.status;
  }
  if (input.tags !== undefined) {
    updates.tags = input.tags.map((t) => t.toLowerCase().trim()).filter(Boolean).slice(0, 8);
  }

  await ref.update(updates);
  return toProjectGQL({ ...record, ...updates }, userId, db);
}

export async function leaveProject(
  projectId: string,
  userId: string,
  db: Firestore
): Promise<ProjectGQL> {
  let updated: ProjectRecord | null = null;

  await db.runTransaction(async (tx) => {
    const ref = db.collection("projects").doc(projectId);
    const doc = await tx.get(ref);
    if (!doc.exists) {
      throw new GraphQLError("Project not found", { extensions: { code: "NOT_FOUND" } });
    }
    const record = docToProject(doc.id, doc.data()!);
    if (record.builderId === userId) {
      throw new GraphQLError("Builder cannot leave — use abandonProject instead", { extensions: { code: "BAD_USER_INPUT" } });
    }
    if (!record.collaboratorIds.includes(userId)) {
      throw new GraphQLError("You are not a collaborator on this project", { extensions: { code: "BAD_USER_INPUT" } });
    }
    const collaboratorIds = record.collaboratorIds.filter((id) => id !== userId);
    const now = new Date().toISOString();
    tx.update(ref, { collaboratorIds, updatedAt: now });
    updated = { ...record, collaboratorIds, updatedAt: now };
  });

  return toProjectGQL(updated!, userId, db);
}

// Ranking happens in memory, so it only looks at the newest projects.
const RANKING_POOL = 200;

export async function topValidatedProjects(
  limit: number = 20,
  offset: number = 0,
  viewerId: string | null,
  db: Firestore
): Promise<ProjectGQL[]> {
  const snap = await db.collection("projects").orderBy("createdAt", "desc").limit(RANKING_POOL).get();
  const scored = await Promise.all(
    snap.docs.map(async (d) => {
      const record = docToProject(d.id, d.data());
      return { record, score: await scoreProject(record, db) };
    })
  );
  // sort() is stable, so equal scores stay newest first.
  return scored
    .sort((a, b) => b.score.total - a.score.total)
    .slice(offset, offset + limit)
    .map(({ record, score }) => toProjectGQL(record, viewerId, db, Promise.resolve(score)));
}

export async function abandonProject(
  projectId: string,
  userId: string,
  db: Firestore
): Promise<ProjectGQL> {
  const ref = db.collection("projects").doc(projectId);
  const doc = await ref.get();
  if (!doc.exists) {
    throw new GraphQLError("Project not found", { extensions: { code: "NOT_FOUND" } });
  }
  const record = docToProject(doc.id, doc.data()!);
  if (record.builderId !== userId) {
    throw new GraphQLError("Only the builder can abandon this project", { extensions: { code: "FORBIDDEN" } });
  }
  if (record.status === "ABANDONED") {
    throw new GraphQLError("Project is already abandoned", { extensions: { code: "BAD_USER_INPUT" } });
  }

  const now = new Date().toISOString();
  await ref.update({ status: "ABANDONED" as ProjectStatus, updatedAt: now });
  return toProjectGQL({ ...record, status: "ABANDONED" as ProjectStatus, updatedAt: now }, userId, db);
}
