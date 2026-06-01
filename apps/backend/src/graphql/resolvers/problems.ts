import { Firestore } from "firebase-admin/firestore";
import { ProblemRecord } from "../types.js";
import { listIdeas, IdeaGQL } from "./ideas.js";
import { listProjectsByProblem, ProjectGQL } from "./projects.js";
import { createNotification } from "./notifications.js";
import { containsBlockedContent, checkRateLimit } from "../../lib/moderation.js";

type ProblemGQL = ProblemRecord & {
  ideas: () => Promise<IdeaGQL[]>;
  projects: () => Promise<ProjectGQL[]>;
};

const seedProblems: ProblemRecord[] = [
  {
    id: "problem-1",
    title: "Indie hackers need a better way to validate startup demand",
    description:
      "People collect feedback in scattered tools instead of seeing demand signals in one place.",
    category: "Validation",
    tags: ["mvp", "validation", "saas"],
    audience: "Indie hackers and solo founders",
    frequency: "DAILY",
    severity: "HIGH",
    workaround: "Posting in Reddit/Twitter and manually counting reactions",
    validationCount: 18,
    notRelevantCount: 0,
    commentCount: 0,
    ideaCount: 0,
    bestIdeaId: null,
    userId: null,
    createdAt: new Date().toISOString()
  },
  {
    id: "problem-2",
    title: "Non-technical founders need a path to builders",
    description:
      "Ideas often stall because the right collaborators never see the problem early enough.",
    category: "Community",
    tags: ["founders", "builders", "community"],
    audience: "Non-technical founders with validated ideas",
    frequency: "WEEKLY",
    severity: "BLOCKING",
    workaround: "Posting on LinkedIn, cold outreach, or hiring agencies",
    validationCount: 12,
    notRelevantCount: 0,
    commentCount: 0,
    ideaCount: 0,
    bestIdeaId: null,
    userId: null,
    createdAt: new Date().toISOString()
  }
];

function docToProblem(doc: FirebaseFirestore.DocumentSnapshot): ProblemRecord {
  const data = doc.data() as Omit<ProblemRecord, "id">;
  return {
    id: doc.id,
    ...data,
    bestIdeaId: data.bestIdeaId ?? null,
    ideaCount: data.ideaCount ?? 0,
    audience: data.audience ?? null,
    frequency: data.frequency ?? null,
    severity: data.severity ?? null,
    workaround: data.workaround ?? null,
  };
}

function toProblemGQL(
  record: ProblemRecord,
  viewerId: string | null,
  db: Firestore | null
): ProblemGQL {
  return {
    ...record,
    ideas: () => listIdeas(record.id, viewerId, db),
    projects: () => db ? listProjectsByProblem(record.id, viewerId, db) : Promise.resolve([]),
  };
}

const TRENDING_GRAVITY = 1.8;

function computeTrendingScore(p: ProblemRecord): number {
  const ageHours = (Date.now() - new Date(p.createdAt).getTime()) / 3_600_000;
  const signal = p.validationCount + p.commentCount * 0.5 + p.ideaCount * 2;
  return signal / Math.pow(ageHours + 2, TRENDING_GRAVITY);
}

export async function listProblems(
  sort: string,
  limit: number,
  offset: number,
  viewerId: string | null,
  db: Firestore | null,
  tag?: string | null
): Promise<ProblemGQL[]> {
  if (!db) {
    const base = tag
      ? seedProblems.filter((p) => p.tags.includes(tag))
      : seedProblems;
    return base.slice(offset, offset + limit).map((p) => toProblemGQL(p, viewerId, db));
  }

  let query: FirebaseFirestore.Query = db.collection("problems");

  if (tag) {
    query = query.where("tags", "array-contains", tag).orderBy("createdAt", "desc");
    const snapshot = await query.limit(limit).offset(offset).get();
    return snapshot.docs.map((d) => toProblemGQL(docToProblem(d), viewerId, db));
  }

  if (sort === "LATEST") {
    const snapshot = await query.orderBy("createdAt", "desc").limit(limit).offset(offset).get();
    return snapshot.docs.map((d) => toProblemGQL(docToProblem(d), viewerId, db));
  }

  if (sort === "MOST_VALIDATED") {
    const snapshot = await query.orderBy("validationCount", "desc").limit(limit).offset(offset).get();
    return snapshot.docs.map((d) => toProblemGQL(docToProblem(d), viewerId, db));
  }

  // TRENDING: fetch recent 90 days, score in-memory, sort, paginate
  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  const snapshot = await query
    .where("createdAt", ">=", ninetyDaysAgo.toISOString())
    .orderBy("createdAt", "desc")
    .limit(500)
    .get();

  const records = snapshot.docs.map((d) => docToProblem(d));
  records.sort((a, b) => computeTrendingScore(b) - computeTrendingScore(a));
  return records.slice(offset, offset + limit).map((p) => toProblemGQL(p, viewerId, db));
}

export async function countProblems(
  sort: string,
  db: Firestore | null,
  tag?: string | null
): Promise<number> {
  if (!db) {
    return tag
      ? seedProblems.filter((p) => p.tags.includes(tag)).length
      : seedProblems.length;
  }

  let query: FirebaseFirestore.Query = db.collection("problems");

  if (tag) {
    query = query.where("tags", "array-contains", tag);
  } else if (sort === "TRENDING") {
    const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
    query = query.where("createdAt", ">=", ninetyDaysAgo.toISOString());
  }

  const snapshot = await query.select().get();
  return snapshot.size;
}

export async function getProblem(
  id: string,
  viewerId: string | null,
  db: Firestore | null
): Promise<ProblemGQL | null> {
  if (!db) {
    const p = seedProblems.find((p) => p.id === id) ?? null;
    return p ? toProblemGQL(p, viewerId, db) : null;
  }

  const doc = await db.collection("problems").doc(id).get();
  if (!doc.exists) return null;
  return toProblemGQL(docToProblem(doc), viewerId, db);
}

export async function createProblem(
  input: { title: string; description: string; category?: string; tags?: string[]; audience?: string; frequency?: string; severity?: string; workaround?: string },
  userId: string,
  db: Firestore | null
): Promise<ProblemGQL> {
  if (containsBlockedContent(input.title) || containsBlockedContent(input.description)) {
    throw new Error("Content violates community guidelines.");
  }
  if (db) await checkRateLimit(userId, "problems", 5, db);

  const problem: ProblemRecord = {
    id: crypto.randomUUID(),
    title: input.title,
    description: input.description,
    category: input.category ?? null,
    tags: input.tags ?? [],
    audience: input.audience ?? null,
    frequency: (input.frequency as ProblemRecord["frequency"]) ?? null,
    severity: (input.severity as ProblemRecord["severity"]) ?? null,
    workaround: input.workaround ?? null,
    validationCount: 0,
    notRelevantCount: 0,
    commentCount: 0,
    ideaCount: 0,
    bestIdeaId: null,
    userId,
    createdAt: new Date().toISOString()
  };

  if (!db) {
    seedProblems.unshift(problem);
    return toProblemGQL(problem, userId, db);
  }

  await db.collection("problems").doc(problem.id).set(problem);
  return toProblemGQL(problem, userId, db);
}

export async function trendingProblems(
  limit: number,
  viewerId: string | null,
  db: Firestore | null
): Promise<ProblemGQL[]> {
  if (!db) return seedProblems.slice(0, limit).map((p) => toProblemGQL(p, viewerId, db));

  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);
  const snapshot = await db
    .collection("problems")
    .where("createdAt", ">=", ninetyDaysAgo.toISOString())
    .orderBy("createdAt", "desc")
    .limit(500)
    .get();

  const records = snapshot.docs.map((d) => docToProblem(d));
  records.sort((a, b) => computeTrendingScore(b) - computeTrendingScore(a));
  return records.slice(0, limit).map((p) => toProblemGQL(p, viewerId, db));
}

export async function featuredProblems(
  limit: number,
  viewerId: string | null,
  db: Firestore | null
): Promise<ProblemGQL[]> {
  if (!db) return [];
  const snapshot = await db
    .collection("problems")
    .where("featured", "==", true)
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();
  return snapshot.docs.map((d) => toProblemGQL(docToProblem(d), viewerId, db));
}

export async function validateProblem(
  problemId: string,
  type: "FACE_THIS" | "NOT_RELEVANT",
  userId: string,
  db: Firestore
): Promise<ProblemGQL> {
  const problemRef = db.collection("problems").doc(problemId);
  const validationRef = db
    .collection("problems")
    .doc(problemId)
    .collection("validations")
    .doc(userId);

  const result = await db.runTransaction(async (tx) => {
    const [problemDoc, validationDoc] = await Promise.all([
      tx.get(problemRef),
      tx.get(validationRef)
    ]);

    if (!problemDoc.exists) {
      throw new Error(`Problem ${problemId} not found`);
    }

    const problemData = problemDoc.data() as Omit<ProblemRecord, "id">;

    if (validationDoc.exists) {
      const existing = validationDoc.data() as { type: "FACE_THIS" | "NOT_RELEVANT" };

      if (existing.type === type) {
        return { id: problemDoc.id, ...problemData, bestIdeaId: problemData.bestIdeaId ?? null, ideaCount: problemData.ideaCount ?? 0 };
      }

      const updates: Record<string, number> = {};
      if (existing.type === "FACE_THIS") {
        updates["validationCount"] = (problemData.validationCount ?? 0) - 1;
        updates["notRelevantCount"] = (problemData.notRelevantCount ?? 0) + 1;
      } else {
        updates["notRelevantCount"] = (problemData.notRelevantCount ?? 0) - 1;
        updates["validationCount"] = (problemData.validationCount ?? 0) + 1;
      }

      tx.update(problemRef, updates);
      tx.set(validationRef, { userId, type, createdAt: new Date().toISOString() });

      return {
        id: problemDoc.id,
        ...problemData,
        bestIdeaId: problemData.bestIdeaId ?? null,
        ideaCount: problemData.ideaCount ?? 0,
        validationCount: updates["validationCount"] ?? problemData.validationCount,
        notRelevantCount: updates["notRelevantCount"] ?? problemData.notRelevantCount
      };
    }

    const updates: Record<string, number> =
      type === "FACE_THIS"
        ? { validationCount: (problemData.validationCount ?? 0) + 1 }
        : { notRelevantCount: (problemData.notRelevantCount ?? 0) + 1 };

    tx.update(problemRef, updates);
    tx.set(validationRef, { userId, type, createdAt: new Date().toISOString() });

    return {
      id: problemDoc.id,
      ...problemData,
      bestIdeaId: problemData.bestIdeaId ?? null,
      ideaCount: problemData.ideaCount ?? 0,
      validationCount: updates["validationCount"] ?? problemData.validationCount,
      notRelevantCount: updates["notRelevantCount"] ?? problemData.notRelevantCount
    };
  });

  if (type === "FACE_THIS" && result.userId && result.userId !== userId) {
    createNotification({
      userId: result.userId,
      type: "PROBLEM_VOTED",
      title: "Someone validated your problem",
      body: result.title,
      link: `/problems/${problemId}`,
    }, db).catch(() => {});
  }

  return toProblemGQL(result, userId, db);
}
