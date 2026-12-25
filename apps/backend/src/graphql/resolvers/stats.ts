import { AggregateField, Firestore } from "firebase-admin/firestore";

export type PlatformStats = {
  problemCount: number;
  validationCount: number;
  builderCount: number;
  projectCount: number;
};

const EMPTY: PlatformStats = { problemCount: 0, validationCount: 0, builderCount: 0, projectCount: 0 };
const CACHE_MS = 60_000;
let cached: { value: PlatformStats; expires: number } | null = null;

export async function getPlatformStats(db: Firestore | null): Promise<PlatformStats> {
  if (!db) return EMPTY;
  if (cached && cached.expires > Date.now()) return cached.value;

  const [problems, builders, projects] = await Promise.all([
    db.collection("problems").aggregate({
      count: AggregateField.count(),
      validations: AggregateField.sum("validationCount"),
    }).get(),
    db.collection("builderProfiles").count().get(),
    db.collection("projects").count().get(),
  ]);

  const value: PlatformStats = {
    problemCount: problems.data().count,
    validationCount: problems.data().validations,
    builderCount: builders.data().count,
    projectCount: projects.data().count,
  };
  cached = { value, expires: Date.now() + CACHE_MS };
  return value;
}
