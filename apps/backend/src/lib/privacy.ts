import type { Firestore } from "firebase-admin/firestore";

export const VISIBILITIES = ["PUBLIC", "BUILDERS_ONLY", "PRIVATE"] as const;

/** Decides which profiles one viewer may open. Looks up whether they are a builder only when it matters. */
export function profileAccess(viewerId: string | null, db: Firestore) {
  let isBuilder: Promise<boolean> | null = null;
  return async (userId: string, visibility: string | null | undefined): Promise<boolean> => {
    if (viewerId === userId) return true;
    if (!visibility || visibility === "PUBLIC") return true;
    if (visibility !== "BUILDERS_ONLY" || !viewerId) return false;
    isBuilder ??= db.collection("builderProfiles").doc(viewerId).get().then((doc) => doc.exists);
    return isBuilder;
  };
}

/** Keeps only the people whose profile the viewer may open, in the same order. */
export async function onlyVisible<T extends { userId: string }>(people: T[], viewerId: string | null, db: Firestore): Promise<T[]> {
  if (people.length === 0) return [];
  const canOpen = profileAccess(viewerId, db);
  const docs = await db.getAll(...people.map((p) => db.collection("users").doc(p.userId)));
  const visible = await Promise.all(people.map((p, i) => canOpen(p.userId, docs[i].data()?.profileVisibility)));
  return people.filter((_, i) => visible[i]);
}
