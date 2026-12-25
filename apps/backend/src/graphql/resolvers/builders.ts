import { Firestore } from "firebase-admin/firestore";
import { GraphQLError } from "graphql";
import { BuilderProfileRecord, Skill, ExperienceLevel, Availability, CollaborationType } from "../types.js";
import { getUserById } from "./users.js";
import { onlyVisible } from "../../lib/privacy.js";
import { listProjectsByBuilder } from "./projects.js";

const VALID_SKILLS = new Set<string>([
  "FRONTEND", "BACKEND", "FULLSTACK", "MOBILE",
  "DESIGN", "PRODUCT", "MARKETING", "DEVOPS", "DATA",
]);

export type BuilderProfileGQL = BuilderProfileRecord & {
  user: () => ReturnType<typeof getUserById>;
  projects: (args: unknown, context: { auth: { userId: string } | null }) => ReturnType<typeof listProjectsByBuilder>;
};

export function toBuilderGQL(record: BuilderProfileRecord, db: Firestore): BuilderProfileGQL {
  return {
    ...record,
    user: () => getUserById(record.userId, db),
    projects: (_args, context) => listProjectsByBuilder(record.userId, context.auth?.userId ?? null, db),
  };
}

export async function upsertBuilderProfile(
  input: {
    skills: Skill[];
    experienceLevel: ExperienceLevel;
    availability: Availability;
    bio?: string | null;
    links?: string[];
    lookingFor?: CollaborationType[];
    focusAreas?: string[];
    timezone?: string | null;
  },
  userId: string,
  db: Firestore
): Promise<BuilderProfileGQL> {
  const skills = [...new Set(input.skills)];
  if (skills.length === 0) {
    throw new GraphQLError("At least one skill required", { extensions: { code: "BAD_USER_INPUT" } });
  }
  for (const s of skills) {
    if (!VALID_SKILLS.has(s)) {
      throw new GraphQLError(`Invalid skill: ${s}`, { extensions: { code: "BAD_USER_INPUT" } });
    }
  }

  const bio = input.bio?.trim() ?? null;
  if (bio && bio.length > 500) {
    throw new GraphQLError("Bio must be 500 characters or fewer", { extensions: { code: "BAD_USER_INPUT" } });
  }

  const links = [...new Set(input.links ?? [])];
  if (links.length > 5) {
    throw new GraphQLError("Maximum 5 links allowed", { extensions: { code: "BAD_USER_INPUT" } });
  }
  for (const link of links) {
    if (!/^https?:\/\//.test(link)) {
      throw new GraphQLError("Links must start with http:// or https://", { extensions: { code: "BAD_USER_INPUT" } });
    }
  }

  const now = new Date().toISOString();
  const ref = db.collection("builderProfiles").doc(userId);
  const existing = await ref.get();
  const createdAt = existing.exists ? (existing.data()!.createdAt as string) : now;

  const record: BuilderProfileRecord = {
    userId,
    skills: skills as Skill[],
    experienceLevel: input.experienceLevel,
    availability: input.availability,
    bio,
    links,
    lookingFor: input.lookingFor ?? [],
    focusAreas: input.focusAreas ?? [],
    timezone: input.timezone?.trim() ?? null,
    createdAt,
    updatedAt: now,
  };

  await ref.set(record);
  return toBuilderGQL(record, db);
}

export function normalizeProfile(data: BuilderProfileRecord): BuilderProfileRecord {
  return {
    ...data,
    lookingFor: data.lookingFor ?? [],
    focusAreas: data.focusAreas ?? [],
    timezone: data.timezone ?? null,
  };
}

export async function getBuilderProfile(
  userId: string,
  viewerId: string | null,
  db: Firestore
): Promise<BuilderProfileGQL | null> {
  const doc = await db.collection("builderProfiles").doc(userId).get();
  if (!doc.exists) return null;
  const [profile] = await onlyVisible([normalizeProfile(doc.data() as BuilderProfileRecord)], viewerId, db);
  return profile ? toBuilderGQL(profile, db) : null;
}

// People can leave the list in Settings, so it is filtered in memory from the newest profiles.
const BUILDER_POOL = 300;

export async function listBuilders(
  {
    skill,
    availability,
    limit = 25,
    offset = 0,
  }: {
    skill?: Skill;
    availability?: Availability;
    limit?: number;
    offset?: number;
  },
  viewerId: string | null,
  db: Firestore
): Promise<BuilderProfileGQL[]> {
  let query: FirebaseFirestore.Query = db.collection("builderProfiles");
  if (skill) query = query.where("skills", "array-contains", skill);
  if (availability) query = query.where("availability", "==", availability);
  query = query.orderBy("updatedAt", "desc").limit(BUILDER_POOL);
  const snap = await query.get();
  const profiles = await onlyVisible(snap.docs.map((d) => normalizeProfile(d.data() as BuilderProfileRecord)), viewerId, db);
  return profiles.slice(offset, offset + limit).map((p) => toBuilderGQL(p, db));
}
