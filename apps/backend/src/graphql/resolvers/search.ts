import { Firestore } from "firebase-admin/firestore";
import { BuilderProfileRecord } from "../types.js";
import { profileAccess } from "../../lib/privacy.js";
import { normalizeProfile, toBuilderGQL } from "./builders.js";
import { docToProblem, toProblemGQL } from "./problems.js";
import { docToProject, toProjectGQL } from "./projects.js";

const POOL = 300;
const MAX_LIMIT = 50;

/** "saas-billing" and "SaaS billing" are the same two words. Matches searchTerms in the frontend's Marked.tsx. */
export function searchTerms(query: string): string[] {
  return query.toLowerCase().split(/[\s\-#,]+/).filter(Boolean);
}

type Field = { text: string | null | undefined; weight: number };

/** How well the fields match. Every word has to appear somewhere, or it is 0. A word counts for its best field, and double when a word in the text starts with it. */
export function relevance(terms: string[], fields: Field[]): number {
  let total = 0;
  for (const term of terms) {
    let best = 0;
    for (const { text, weight } of fields) {
      const value = (text ?? "").toLowerCase();
      if (!value.includes(term)) continue;
      const startsWord = value.split(/[^\p{L}\p{N}]+/u).some((word) => word.startsWith(term));
      best = Math.max(best, startsWord ? weight * 2 : weight);
    }
    if (best === 0) return 0;
    total += best;
  }
  return total;
}

/** Best matches first. Equal matches go by `tie`, highest first. */
function rank<T>(items: T[], terms: string[], fields: (item: T) => Field[], tie: (item: T) => number, limit: number): T[] {
  return items
    .map((item) => ({ item, score: relevance(terms, fields(item)) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || tie(b.item) - tie(a.item))
    .slice(0, limit)
    .map(({ item }) => item);
}

export async function searchAll(query: string, limit: number = 8, viewerId: string | null, db: Firestore | null) {
  const terms = searchTerms(query.slice(0, 200)).slice(0, 12);
  if (!db || terms.length === 0) return { problems: [], projects: [], builders: [] };
  const max = Math.min(Math.max(1, limit), MAX_LIMIT);

  const [problemsSnap, projectsSnap, buildersSnap] = await Promise.all([
    db.collection("problems").orderBy("createdAt", "desc").limit(POOL).get(),
    db.collection("projects").orderBy("createdAt", "desc").limit(POOL).get(),
    db.collection("builderProfiles").limit(POOL).get(),
  ]);

  const problems = rank(
    problemsSnap.docs.map(docToProblem),
    terms,
    (p) => [
      { text: p.title, weight: 4 },
      { text: p.category, weight: 2 },
      { text: p.tags.join(" "), weight: 2 },
      { text: p.description, weight: 1 },
    ],
    (p) => p.validationCount,
    max
  );

  const projects = rank(
    projectsSnap.docs.map((d) => docToProject(d.id, d.data())),
    terms,
    (p) => [
      { text: p.title, weight: 4 },
      { text: p.tags.join(" "), weight: 2 },
      { text: p.description, weight: 1 },
    ],
    (p) => p.waitlistCount,
    max
  );

  // Names live on the user documents
  const profiles = buildersSnap.docs.map((d) => normalizeProfile(d.data() as BuilderProfileRecord));
  const userDocs = profiles.length ? await db.getAll(...profiles.map((b) => db.collection("users").doc(b.userId))) : [];
  const canOpen = profileAccess(viewerId, db);
  const visible = await Promise.all(userDocs.map((d) => canOpen(d.id, d.data()?.profileVisibility)));
  const names = new Map(userDocs.map((d) => [d.id, d.data()?.displayName as string | undefined]));
  const builders = rank(
    profiles.filter((_, i) => visible[i]),
    terms,
    (b) => [
      { text: names.get(b.userId), weight: 4 },
      { text: b.skills.join(" "), weight: 2 },
      { text: b.focusAreas.join(" "), weight: 2 },
      { text: b.bio, weight: 1 },
    ],
    (b) => Date.parse(b.updatedAt) || 0,
    max
  );

  return {
    problems: problems.map((p) => toProblemGQL(p, viewerId, db)),
    projects: projects.map((p) => toProjectGQL(p, viewerId, db)),
    builders: builders.map((b) => toBuilderGQL(b, db)),
  };
}
