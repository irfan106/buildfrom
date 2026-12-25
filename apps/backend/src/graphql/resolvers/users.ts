import { Firestore } from "firebase-admin/firestore";
import { UserRecord, ProblemRecord, BuilderProfileRecord, NotificationPrefsRecord, DEFAULT_NOTIF_PREFS } from "../types.js";
import { listFollowedProjectIds } from "./projectFollowers.js";
import { docToProblem, toProblemGQL } from "./problems.js";
import { profileAccess, VISIBILITIES } from "../../lib/privacy.js";
import { checkText } from "../../lib/limits.js";
import { GraphQLError } from "graphql";
import { listProjectsByBuilder, listProjectsByIds } from "./projects.js";

type UserGQL = UserRecord & {
  isHidden?: boolean;
  problemsPosted: ProblemRecord[];
  builderProfile: () => Promise<(BuilderProfileRecord & { user: () => Promise<UserRecord | null> }) | null>;
  followedProjects: () => Promise<unknown[]>;
  projects: () => Promise<unknown[]>;
};

const PRIVATE_FIELDS = {
  email: null,
  notificationPrefs: { ...DEFAULT_NOTIF_PREFS },
  interests: [] as string[],
};

function isPublic(user: { profileVisibility?: string }): boolean {
  return !user.profileVisibility || user.profileVisibility === "PUBLIC";
}

/** What is left of a person whose profile is not open to everyone. */
function hideDetails(user: UserRecord): UserRecord {
  return {
    ...user,
    ...PRIVATE_FIELDS,
    bio: null,
    location: null,
    website: null,
    github: null,
    twitter: null,
  };
}

async function fetchUserGQL(
  id: string,
  db: Firestore,
  viewerId?: string
): Promise<UserGQL | null> {
  const doc = await db.collection("users").doc(id).get();
  if (!doc.exists) return null;

  const data = doc.data() as Omit<UserRecord, "id">;

  // The name stays, because it is already on everything they posted.
  if (!(await profileAccess(viewerId ?? null, db)(id, data.profileVisibility))) {
    return {
      ...hideDetails({ id, ...data }),
      isHidden: true,
      problemsPosted: [],
      builderProfile: async () => null,
      followedProjects: async () => [],
      projects: async () => [],
    };
  }

  const problemsSnap = await db
    .collection("problems")
    .where("userId", "==", id)
    .orderBy("createdAt", "desc")
    .limit(50)
    .get();

  const problemsPosted = problemsSnap.docs.map((d) => toProblemGQL(docToProblem(d), viewerId ?? null, db));

  const isSelf = viewerId === id;

  return {
    id,
    ...data,
    email: isSelf ? data.email : null,
    location: data.location ?? null,
    website:  data.website  ?? null,
    github:   data.github   ?? null,
    twitter:  data.twitter  ?? null,
    notificationPrefs: { ...DEFAULT_NOTIF_PREFS, ...(isSelf ? data.notificationPrefs ?? {} : {}) },
    profileVisibility: data.profileVisibility ?? "PUBLIC",
    onboarded: data.onboarded ?? false,
    interests: isSelf ? data.interests ?? [] : [],
    problemsPosted,
    builderProfile: async () => {
      const bpDoc = await db.collection("builderProfiles").doc(id).get();
      if (!bpDoc.exists) return null;
      const bpData = bpDoc.data() as BuilderProfileRecord;
      return {
        ...bpData,
        lookingFor: bpData.lookingFor ?? [],
        focusAreas: bpData.focusAreas ?? [],
        timezone: bpData.timezone ?? null,
        user: () => getUserById(id, db),
      };
    },
    followedProjects: async () => {
      if (!isSelf) return [];
      const ids = await listFollowedProjectIds(id, db);
      return listProjectsByIds(ids, id, db);
    },
    projects: () => listProjectsByBuilder(id, viewerId ?? null, db),
  };
}

export async function getUser(
  id: string,
  viewerId: string | null,
  db: Firestore | null
): Promise<UserGQL | null> {
  if (!db) return null;
  return fetchUserGQL(id, db, viewerId ?? undefined);
}

export async function getMe(
  userId: string,
  email: string,
  db: Firestore | null
): Promise<UserGQL> {
  if (!db) {
    const displayName = email.split("@")[0] ?? email;
    return {
      id: userId,
      displayName,
      email,
      bio: null,
      location: null,
      website: null,
      github: null,
      twitter: null,
      createdAt: new Date().toISOString(),
      notificationPrefs: { ...DEFAULT_NOTIF_PREFS },
      profileVisibility: "PUBLIC",
      onboarded: false,
      interests: [],
      problemsPosted: [],
      builderProfile: async () => null,
      followedProjects: async () => [],
      projects: async () => [],
    };
  }
  return (await fetchUserGQL(userId, db, userId)) ?? {
    id: userId,
    displayName: email.split("@")[0] ?? email,
    email,
    bio: null,
    location: null,
    website: null,
    github: null,
    twitter: null,
    createdAt: new Date().toISOString(),
    notificationPrefs: { ...DEFAULT_NOTIF_PREFS },
    profileVisibility: "PUBLIC",
    onboarded: false,
    interests: [],
    problemsPosted: [],
    builderProfile: async () => null,
    followedProjects: async () => [],
    projects: async () => [],
  };
}

export async function updateNotificationPrefs(
  userId: string,
  email: string,
  input: Partial<NotificationPrefsRecord>,
  db: Firestore
): Promise<UserGQL> {
  // Writes only the switches that changed, so two quick changes cannot undo each other.
  const changed = Object.fromEntries(Object.entries(input).filter(([, on]) => typeof on === "boolean"));
  await db.collection("users").doc(userId).set(
    { notificationPrefs: changed, updatedAt: new Date().toISOString() },
    { merge: true }
  );
  return (await fetchUserGQL(userId, db, userId))!;
}

export async function updatePrivacySettings(
  userId: string,
  profileVisibility: string,
  db: Firestore
): Promise<UserGQL> {
  if (!(VISIBILITIES as readonly string[]).includes(profileVisibility)) {
    throw new GraphQLError("Pick who can open your profile", { extensions: { code: "BAD_USER_INPUT" } });
  }
  await db.collection("users").doc(userId).set(
    { profileVisibility, updatedAt: new Date().toISOString() },
    { merge: true }
  );
  return (await fetchUserGQL(userId, db, userId))!;
}

export async function deleteMyAccount(userId: string, db: Firestore): Promise<boolean> {
  const BATCH_LIMIT = 400;

  async function deleteWhere(col: string, field: string, value: string) {
    let done = false;
    while (!done) {
      const snap = await db.collection(col).where(field, "==", value).limit(BATCH_LIMIT).get();
      if (snap.empty) { done = true; break; }
      const batch = db.batch();
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      if (snap.size < BATCH_LIMIT) done = true;
    }
  }

  async function anonymizeWhere(col: string, field: string, value: string, update: Record<string, unknown>) {
    let done = false;
    while (!done) {
      const snap = await db.collection(col).where(field, "==", value).limit(BATCH_LIMIT).get();
      if (snap.empty) { done = true; break; }
      const batch = db.batch();
      snap.docs.forEach((d) => batch.update(d.ref, update));
      await batch.commit();
      if (snap.size < BATCH_LIMIT) done = true;
    }
  }

  await Promise.all([
    // Anonymize public content — preserve community value
    anonymizeWhere("problems", "userId", userId, { userId: null }),
    anonymizeWhere("ideas", "userId", userId, { userId: null }),
    anonymizeWhere("comments", "userId", userId, { userId: null, text: "[deleted]" }),
    anonymizeWhere("projects", "builderId", userId, { builderId: null }),
    // Remove from collaborator lists
    db.collection("projects").where("collaboratorIds", "array-contains", userId).limit(BATCH_LIMIT).get()
      .then((snap) => {
        if (snap.empty) return;
        const batch = db.batch();
        snap.docs.forEach((d) => {
          const ids: string[] = d.data().collaboratorIds ?? [];
          batch.update(d.ref, { collaboratorIds: ids.filter((id) => id !== userId) });
        });
        return batch.commit();
      }),
    // Hard-delete personal data
    deleteWhere("waitlistEntries", "userId", userId),
    deleteWhere("payIntents", "userId", userId),
    deleteWhere("projectFollowers", "userId", userId),
    deleteWhere("joinRequests", "userId", userId),
    deleteWhere("notifications", "userId", userId),
    deleteWhere("builderProfiles", "userId", userId),
    deleteWhere("savedProblems", "userId", userId),
    deleteWhere("commentReactions", "userId", userId),
  ]);

  await db.collection("users").doc(userId).delete();
  return true;
}

export async function completeOnboarding(
  userId: string,
  interests: string[],
  db: Firestore
): Promise<UserGQL> {
  await db.collection("users").doc(userId).set(
    { onboarded: true, interests: interests.slice(0, 20).map((tag) => tag.slice(0, 60)), updatedAt: new Date().toISOString() },
    { merge: true }
  );
  return (await fetchUserGQL(userId, db, userId))!;
}

export async function searchUsers(query: string, limit: number = 5, db: Firestore): Promise<UserRecord[]> {
  if (!query.trim()) return [];
  const snap = await db.collection("users")
    .orderBy("displayName")
    .startAt(query)
    .endAt(query + "")
    .limit(limit)
    .get();
  return snap.docs
    .map((d) => ({ id: d.id, ...d.data() } as UserRecord))
    .filter((u) => u.profileVisibility !== "PRIVATE")
    .map((u) => (isPublic(u) ? { ...u, ...PRIVATE_FIELDS } : hideDetails(u)));
}

/** Looks up someone else as an author or a member. Never returns their email or settings, and only the name when their profile is not public. */
export async function getUserById(userId: string, db: Firestore): Promise<UserRecord | null> {
  const doc = await db.collection("users").doc(userId).get();
  if (!doc.exists) return null;
  const data = doc.data() as Omit<UserRecord, "id">;
  const user: UserRecord = { id: userId, ...data };
  return isPublic(user) ? { ...user, ...PRIVATE_FIELDS } : hideDetails(user);
}

export async function updateUserProfile(
  userId: string,
  email: string,
  displayName: string | undefined,
  bio: string | undefined,
  location: string | undefined,
  website: string | undefined,
  github: string | undefined,
  twitter: string | undefined,
  db: Firestore
): Promise<UserGQL> {
  if (displayName !== undefined) displayName = checkText(displayName, "Name", 80);
  bio = bio === undefined ? undefined : checkText(bio, "Bio", 1000, 0);
  location = location === undefined ? undefined : checkText(location, "Location", 120, 0);
  website = website === undefined ? undefined : checkText(website, "Website", 300, 0);
  github = github === undefined ? undefined : checkText(github, "GitHub", 100, 0);
  twitter = twitter === undefined ? undefined : checkText(twitter, "X", 100, 0);

  const now = new Date().toISOString();
  const userRef = db.collection("users").doc(userId);
  const existing = await userRef.get();

  await userRef.set(
    {
      email,
      ...(displayName !== undefined && { displayName }),
      ...(bio       !== undefined && { bio }),
      ...(location  !== undefined && { location }),
      ...(website   !== undefined && { website }),
      ...(github    !== undefined && { github }),
      ...(twitter   !== undefined && { twitter }),
      ...(!existing.data()?.createdAt && { createdAt: now }),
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

  const problemsPosted = problemsSnap.docs.map((d) => toProblemGQL(docToProblem(d), userId, db));

  return {
    id: userId,
    ...data,
    problemsPosted,
    builderProfile: async () => {
      const bpDoc = await db.collection("builderProfiles").doc(userId).get();
      if (!bpDoc.exists) return null;
      const bpData = bpDoc.data() as BuilderProfileRecord;
      return {
        ...bpData,
        lookingFor: bpData.lookingFor ?? [],
        focusAreas: bpData.focusAreas ?? [],
        timezone: bpData.timezone ?? null,
        user: () => getUserById(userId, db),
      };
    },
    followedProjects: async () => {
      const ids = await listFollowedProjectIds(userId, db);
      return listProjectsByIds(ids, userId, db);
    },
    projects: () => listProjectsByBuilder(userId, userId, db),
  };
}
