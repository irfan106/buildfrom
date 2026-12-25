import { Firestore } from "firebase-admin/firestore";
import { GraphQLError } from "graphql";
import { computeScore } from "../lib/validationScore.js";
import { getProject } from "./projects.js";

export type AnalyticsTimePoint = {
  date: string;
  waitlistCount: number;
  payIntentCount: number;
  followerCount: number;
  voteCount: number;
};

export type ValidationScoreBreakdown = {
  total: number;
  voteScore: number;
  waitlistScore: number;
  engagementScore: number;
  inputs: {
    voteCount: number;
    waitlistCount: number;
    followerCount: number;
    commentCount: number;
    payIntentCount: number;
  };
};

export type ProjectAnalyticsResult = {
  project: () => ReturnType<typeof getProject>;
  current: ValidationScoreBreakdown;
  timeline: AnalyticsTimePoint[];
};

function toDateStr(iso: string): string {
  return iso.slice(0, 10);
}

function buildDayRange(days: number): string[] {
  const result: string[] = [];
  const now = new Date();
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    result.push(d.toISOString().slice(0, 10));
  }
  return result;
}

export async function getProjectAnalytics(
  projectId: string,
  days: number = 30,
  viewerId: string,
  db: Firestore
): Promise<ProjectAnalyticsResult> {
  const projectSnap = await db.collection("projects").doc(projectId).get();
  if (!projectSnap.exists) {
    throw new GraphQLError("Project not found", { extensions: { code: "NOT_FOUND" } });
  }
  const pData = projectSnap.data()!;

  if (pData.builderId !== viewerId) {
    throw new GraphQLError("Analytics are only available to the project builder", {
      extensions: { code: "FORBIDDEN" },
    });
  }

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffISO = cutoff.toISOString();

  const ideaId = (pData.ideaId as string) ?? null;

  const [waitlistSnap, payIntentsSnap, followersSnap, ideaVotesSnap] = await Promise.all([
    db.collection("waitlistEntries")
      .where("projectId", "==", projectId)
      .where("createdAt", ">=", cutoffISO)
      .get(),
    db.collection("payIntents")
      .where("projectId", "==", projectId)
      .where("createdAt", ">=", cutoffISO)
      .get(),
    db.collection("projectFollowers")
      .where("projectId", "==", projectId)
      .where("createdAt", ">=", cutoffISO)
      .get(),
    ideaId
      ? db.collection("ideaVotes")
          .where("ideaId", "==", ideaId)
          .where("createdAt", ">=", cutoffISO)
          .get()
      : Promise.resolve({ docs: [] as FirebaseFirestore.QueryDocumentSnapshot[] }),
  ]);

  const dayRange = buildDayRange(days);
  const buckets: Record<string, AnalyticsTimePoint> = {};
  for (const d of dayRange) {
    buckets[d] = { date: d, waitlistCount: 0, payIntentCount: 0, followerCount: 0, voteCount: 0 };
  }

  for (const doc of waitlistSnap.docs) {
    const d = toDateStr(doc.data().createdAt as string);
    if (buckets[d]) buckets[d].waitlistCount++;
  }
  for (const doc of payIntentsSnap.docs) {
    const d = toDateStr(doc.data().createdAt as string);
    if (buckets[d]) buckets[d].payIntentCount++;
  }
  for (const doc of followersSnap.docs) {
    const d = toDateStr(doc.data().createdAt as string);
    if (buckets[d]) buckets[d].followerCount++;
  }
  for (const doc of ideaVotesSnap.docs) {
    const d = toDateStr(doc.data().createdAt as string);
    if (buckets[d]) buckets[d].voteCount++;
  }

  const timeline = dayRange.map((d) => buckets[d]);

  const [ideaSnap, problemSnap] = await Promise.all([
    ideaId ? db.collection("ideas").doc(ideaId).get() : Promise.resolve(null),
    db.collection("problems").doc(pData.problemId as string).get(),
  ]);

  const inputs = {
    voteCount: ideaSnap?.exists ? ((ideaSnap.data()!.voteCount as number) ?? 0) : 0,
    waitlistCount: (pData.waitlistCount as number) ?? 0,
    followerCount: (pData.followerCount as number) ?? 0,
    commentCount: problemSnap.exists ? ((problemSnap.data()!.commentCount as number) ?? 0) : 0,
    payIntentCount: (pData.payIntentCount as number) ?? 0,
  };
  const { total, voteScore, waitlistScore, engagementScore } = computeScore(inputs);

  return {
    project: () => getProject(projectId, viewerId, db),
    current: { total, voteScore, waitlistScore, engagementScore, inputs },
    timeline,
  };
}
