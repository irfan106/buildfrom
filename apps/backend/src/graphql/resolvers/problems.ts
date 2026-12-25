import { Firestore } from "firebase-admin/firestore";
import { inBackground } from "../../lib/background.js";
import { checkText } from "../../lib/limits.js";
import { ProblemRecord } from "../types.js";
import { listIdeas, IdeaGQL } from "./ideas.js";
import { listProjectsByProblem, ProjectGQL } from "./projects.js";
import { createNotification } from "./notifications.js";
import { containsBlockedContent, checkRateLimit } from "../../lib/moderation.js";
import { normalizeTags, tagVariants } from "../../lib/tags.js";

type ValidationType = "FACE_THIS" | "NOT_RELEVANT";

type ProblemGQL = ProblemRecord & {
  myValidation: () => Promise<ValidationType | null>;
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

export function docToProblem(doc: FirebaseFirestore.DocumentSnapshot): ProblemRecord {
  const data = doc.data() as Omit<ProblemRecord, "id">;
  return {
    id: doc.id,
    ...data,
    tags: data.tags ?? [],
    bestIdeaId: data.bestIdeaId ?? null,
    ideaCount: data.ideaCount ?? 0,
    validationCount: data.validationCount ?? 0,
    notRelevantCount: data.notRelevantCount ?? 0,
    commentCount: data.commentCount ?? 0,
    audience: data.audience ?? null,
    frequency: data.frequency ?? null,
    severity: data.severity ?? null,
    workaround: data.workaround ?? null,
    category: data.category ?? null,
    userId: data.userId ?? null,
  };
}

export function toProblemGQL(
  record: ProblemRecord,
  viewerId: string | null,
  db: Firestore | null
): ProblemGQL {
  return {
    ...record,
    tags: normalizeTags(record.tags),
    myValidation: async () => {
      if (!db || !viewerId) return null;
      const doc = await db.collection("problems").doc(record.id).collection("validations").doc(viewerId).get();
      return doc.exists ? (doc.data() as { type: ValidationType }).type : null;
    },
    ideas: () => listIdeas(record.id, viewerId, db),
    projects: () => db ? listProjectsByProblem(record.id, viewerId, db) : Promise.resolve([]),
  };
}

const TRENDING_GRAVITY = 1.8;
// Ranking happens in memory, so it only looks at the newest problems.
const RANKING_POOL = 500;

function computeTrendingScore(p: ProblemRecord): number {
  const ageHours = (Date.now() - new Date(p.createdAt).getTime()) / 3_600_000;
  const signal = p.validationCount + p.commentCount * 0.5 + p.ideaCount * 2;
  return signal / Math.pow(ageHours + 2, TRENDING_GRAVITY);
}

function sortProblems(records: ProblemRecord[], sort: string): ProblemRecord[] {
  if (sort === "LATEST") return records.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (sort === "MOST_VALIDATED") return records.sort((a, b) => b.validationCount - a.validationCount);
  return records.sort((a, b) => computeTrendingScore(b) - computeTrendingScore(a));
}

async function fetchPool(db: Firestore, tag?: string | null): Promise<ProblemRecord[]> {
  let query: FirebaseFirestore.Query = db.collection("problems");
  if (tag) query = query.where("tags", "array-contains-any", tagVariants(tag));
  const snapshot = await query.orderBy("createdAt", "desc").limit(RANKING_POOL).get();
  return snapshot.docs.map(docToProblem);
}

function inCategory(category?: string | null) {
  const wanted = category?.toLowerCase();
  return (p: ProblemRecord) => !wanted || (p.category ?? "").toLowerCase() === wanted;
}

export type ProblemFilter = { tag?: string | null; category?: string | null };

export async function listProblems(
  sort: string,
  limit: number,
  offset: number,
  viewerId: string | null,
  db: Firestore | null,
  { tag, category }: ProblemFilter = {}
): Promise<ProblemGQL[]> {
  if (!db) {
    const [plain] = tag ? tagVariants(tag) : [null];
    return seedProblems
      .filter((p) => !plain || p.tags.includes(plain))
      .filter(inCategory(category))
      .slice(offset, offset + limit)
      .map((p) => toProblemGQL(p, viewerId, db));
  }

  // Unfiltered date and vote sorts can page inside Firestore.
  if (!tag && !category && sort !== "TRENDING") {
    const field = sort === "LATEST" ? "createdAt" : "validationCount";
    const snapshot = await db.collection("problems").orderBy(field, "desc").limit(limit).offset(offset).get();
    return snapshot.docs.map((d) => toProblemGQL(docToProblem(d), viewerId, db));
  }

  // Trending has no age cutoff: the score already pushes old problems down,
  // and a cutoff leaves the feed empty whenever posting slows.
  const records = (await fetchPool(db, tag)).filter(inCategory(category));
  return sortProblems(records, sort)
    .slice(offset, offset + limit)
    .map((p) => toProblemGQL(p, viewerId, db));
}

export async function countProblems(
  sort: string,
  db: Firestore | null,
  { tag, category }: ProblemFilter = {}
): Promise<number> {
  if (!db) {
    const [plain] = tag ? tagVariants(tag) : [null];
    return seedProblems.filter((p) => !plain || p.tags.includes(plain)).filter(inCategory(category)).length;
  }
  if (tag || category) return (await fetchPool(db, tag)).filter(inCategory(category)).length;

  const total = (await db.collection("problems").count().get()).data().count;
  return sort === "TRENDING" ? Math.min(total, RANKING_POOL) : total;
}

type Facet = { name: string; count: number };

function tally(names: string[], limit: number): Facet[] {
  const counts = new Map<string, number>();
  for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
  return [...counts]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
    .slice(0, limit);
}

/** Tags and categories that really have problems behind them, for the feed filters. */
export async function getFeedFacets(db: Firestore | null): Promise<{ tags: Facet[]; categories: Facet[] }> {
  const pool = db ? await fetchPool(db) : seedProblems;
  return {
    tags: tally(pool.flatMap((p) => normalizeTags(p.tags)), 12),
    // "Other" says the least, so it goes last however many problems it has.
    categories: tally(pool.flatMap((p) => (p.category ? [p.category] : [])), 12).sort((x, y) => Number(x.name === "other") - Number(y.name === "other")),
  };
}

const STOPWORDS = new Set(
  "a an and are as at be but by can cant do does dont for from get has have how i in into is it its just my need needs no not of on or our so still take takes that the their there they this to too up want we when who with without you your".split(" ")
);

function keywords(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/['’]/g, "")
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length > 2 && !STOPWORDS.has(w))
      .map((w) => w.replace(/(ing|ers|er|es|s)$/, "") || w)
  );
}

/** Also matches a word that is still being typed, or a longer form of the same word. */
function hasWord(words: Set<string>, wanted: string): boolean {
  if (words.has(wanted)) return true;
  return wanted.length >= 4 && [...words].some((w) => w.startsWith(wanted) || (w.length >= 4 && wanted.startsWith(w)));
}

export async function similarProblems(
  text: string,
  limit: number,
  excludeId: string | null,
  viewerId: string | null,
  db: Firestore | null
): Promise<ProblemGQL[]> {
  const wanted = keywords(text);
  if (wanted.size === 0) return [];
  const pool = db ? await fetchPool(db) : seedProblems;

  return pool
    .filter((p) => p.id !== excludeId)
    .map((p) => {
      const title = keywords(p.title);
      const rest = keywords(`${p.description} ${normalizeTags(p.tags).join(" ")}`);
      let score = 0;
      for (const word of wanted) score += hasWord(title, word) ? 2 : hasWord(rest, word) ? 1 : 0;
      return { p, score };
    })
    .filter(({ score }) => score >= 2)
    .sort((a, b) => b.score - a.score || b.p.validationCount - a.p.validationCount)
    .slice(0, limit)
    .map(({ p }) => toProblemGQL(p, viewerId, db));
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
  const title = checkText(input.title, "Title", 100);
  const description = checkText(input.description, "Description", 5000);
  if (containsBlockedContent(title) || containsBlockedContent(description)) {
    throw new Error("Content violates community guidelines.");
  }
  if (db) await checkRateLimit(userId, "problems", 5, db);

  const problem: ProblemRecord = {
    id: crypto.randomUUID(),
    title,
    description,
    category: checkText(input.category, "Category", 60, 0) || null,
    tags: normalizeTags(input.tags).slice(0, 8).map((tag) => tag.slice(0, 40)),
    audience: checkText(input.audience, "Audience", 300, 0) || null,
    frequency: (input.frequency as ProblemRecord["frequency"]) ?? null,
    severity: (input.severity as ProblemRecord["severity"]) ?? null,
    workaround: checkText(input.workaround, "Workaround", 2000, 0) || null,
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
  return listProblems("TRENDING", limit, 0, viewerId, db);
}

/** Hand-picked problems first, topped up with the most validated ones. */
export async function featuredProblems(
  limit: number,
  viewerId: string | null,
  db: Firestore | null
): Promise<ProblemGQL[]> {
  if (!db) return listProblems("MOST_VALIDATED", limit, 0, viewerId, db);

  const snapshot = await db
    .collection("problems")
    .where("featured", "==", true)
    .orderBy("createdAt", "desc")
    .limit(limit)
    .get();
  const picked = snapshot.docs.map((d) => toProblemGQL(docToProblem(d), viewerId, db));
  if (picked.length >= limit) return picked;

  const pickedIds = new Set(picked.map((p) => p.id));
  const top = await listProblems("MOST_VALIDATED", limit + picked.length, 0, viewerId, db);
  return [...picked, ...top.filter((p) => !pickedIds.has(p.id))].slice(0, limit);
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
    inBackground(createNotification({
      userId: result.userId,
      type: "PROBLEM_VOTED",
      title: "Someone validated your problem",
      body: result.title,
      link: `/problems/${problemId}`,
    }, db));
  }

  return toProblemGQL(result, userId, db);
}
