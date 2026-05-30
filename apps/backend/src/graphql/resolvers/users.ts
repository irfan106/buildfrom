import { Firestore } from "firebase-admin/firestore";
import { UserRecord, ProblemRecord, BuilderProfileRecord } from "../types.js";
import { listFollowedProjectIds } from "./projectFollowers.js";
import { listProjectsByIds } from "./projects.js";

type UserGQL = UserRecord & {
  problemsPosted: ProblemRecord[];
  builderProfile: () => Promise<(BuilderProfileRecord & { user: () => Promise<UserRecord | null> }) | null>;
  followedProjects: () => Promise<unknown[]>;
};

async function fetchUserGQL(
  id: string,
  db: Firestore,
  viewerId?: string
): Promise<UserGQL | null> {
  const doc = await db.collection("users").doc(id).get();
  if (!doc.exists) return null;

  const data = doc.data() as Omit<UserRecord, "id">;
  const problemsSnap = await db
    .collection("problems")
    .where("userId", "==", id)
    .orderBy("createdAt", "desc")
    .limit(10)
    .get();

  const problemsPosted: ProblemRecord[] = problemsSnap.docs.map((d) => {
    const pdata = d.data() as Omit<ProblemRecord, "id">;
    return { id: d.id, ...pdata };
  });

  const isSelf = viewerId === id;

  return {
    id,
    ...data,
    problemsPosted,
    builderProfile: async () => {
      const bpDoc = await db.collection("builderProfiles").doc(id).get();
      if (!bpDoc.exists) return null;
      const bpData = bpDoc.data() as BuilderProfileRecord;
      return { ...bpData, user: () => getUserById(id, db) };
    },
    followedProjects: async () => {
      if (!isSelf) return [];
      const ids = await listFollowedProjectIds(id, db);
      return listProjectsByIds(ids, id, db);
    },
  };
}

export async function getUser(
  id: string,
  db: Firestore | null
): Promise<UserGQL | null> {
  if (!db) return null;
  return fetchUserGQL(id, db);
}

export async function getMe(
  userId: string,
  db: Firestore | null
): Promise<UserGQL | null> {
  if (!db) return null;
  return fetchUserGQL(userId, db, userId);
}

export async function getUserById(userId: string, db: Firestore): Promise<UserRecord | null> {
  const doc = await db.collection("users").doc(userId).get();
  if (!doc.exists) return null;
  const data = doc.data() as Omit<UserRecord, "id">;
  return { id: userId, ...data };
}

export async function updateUserProfile(
  userId: string,
  email: string,
  displayName: string | undefined,
  bio: string | undefined,
  db: Firestore
): Promise<UserGQL> {
  const now = new Date().toISOString();
  const userRef = db.collection("users").doc(userId);

  await userRef.set(
    {
      email,
      ...(displayName !== undefined && { displayName }),
      ...(bio !== undefined && { bio }),
      createdAt: now,
      updatedAt: now
    },
    { merge: true }
  );

  const doc = await userRef.get();
  const data = doc.data() as Omit<UserRecord, "id">;

  // Ensure createdAt is always present (first-time upsert may have just set it)
  if (!data.createdAt) {
    data.createdAt = now;
  }

  const problemsSnap = await db
    .collection("problems")
    .where("userId", "==", userId)
    .orderBy("createdAt", "desc")
    .limit(10)
    .get();

  const problemsPosted: ProblemRecord[] = problemsSnap.docs.map((d) => {
    const pdata = d.data() as Omit<ProblemRecord, "id">;
    return { id: d.id, ...pdata };
  });

  return {
    id: userId,
    ...data,
    problemsPosted,
    builderProfile: async () => {
      const bpDoc = await db.collection("builderProfiles").doc(userId).get();
      if (!bpDoc.exists) return null;
      const bpData = bpDoc.data() as BuilderProfileRecord;
      return { ...bpData, user: () => getUserById(userId, db) };
    },
    followedProjects: async () => {
      const ids = await listFollowedProjectIds(userId, db);
      return listProjectsByIds(ids, userId, db);
    },
  };
}
