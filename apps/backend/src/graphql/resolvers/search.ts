import { Firestore } from "firebase-admin/firestore";
import { ProblemRecord, BuilderProfileRecord } from "../types.js";
import { getUserById } from "./users.js";

type ProjectSnap = { id: string; title: string; description: string | null; status: string; builderId: string; createdAt: string; [key: string]: unknown };

export async function searchAll(
  query: string,
  limit: number = 8,
  viewerId: string | null,
  db: Firestore | null
) {
  if (!db) return { problems: [], projects: [], builders: [] };
  const q = query.toLowerCase().trim();
  if (!q) return { problems: [], projects: [], builders: [] };

  const [problemsSnap, projectsSnap, buildersSnap] = await Promise.all([
    db.collection("problems").orderBy("createdAt", "desc").limit(300).get(),
    db.collection("projects").orderBy("createdAt", "desc").limit(300).get(),
    db.collection("builderProfiles").limit(300).get(),
  ]);

  const problems = problemsSnap.docs
    .map((d) => ({ id: d.id, ...d.data() } as ProblemRecord))
    .filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        (p.category ?? "").toLowerCase().includes(q) ||
        (p.tags ?? []).some((t) => t.toLowerCase().includes(q))
    )
    .slice(0, limit)
    .map((p) => ({
      ...p,
      tags: p.tags ?? [],
      validationCount: p.validationCount ?? 0,
      notRelevantCount: p.notRelevantCount ?? 0,
      commentCount: p.commentCount ?? 0,
      ideaCount: p.ideaCount ?? 0,
      bestIdeaId: p.bestIdeaId ?? null,
      ideas: () => Promise.resolve([]),
      projects: () => Promise.resolve([]),
    }));

  const projects = projectsSnap.docs
    .map((d) => ({ id: d.id, ...d.data() } as ProjectSnap))
    .filter(
      (p) =>
        (p.title ?? "").toLowerCase().includes(q) ||
        (p.description ?? "").toLowerCase().includes(q)
    )
    .slice(0, limit)
    .map((p) => ({
      ...p,
      isBuilder: p.builderId === viewerId,
      isCollaborator: false,
      isFollowing: false,
      builder: () => db ? getUserById(p.builderId, db) : Promise.resolve(null),
      collaboratorIds: (p.collaboratorIds as string[]) ?? [],
      collaborators: () => Promise.resolve([]),
      pendingJoinRequests: () => Promise.resolve([]),
      myJoinRequest: null,
      followerCount: (p.followerCount as number) ?? 0,
      updateCount: (p.updateCount as number) ?? 0,
      waitlistCount: (p.waitlistCount as number) ?? 0,
      payIntentCount: (p.payIntentCount as number) ?? 0,
      validationScore: (p.validationScore as number) ?? 0,
    }));

  // Batch-fetch user docs so we can also search by displayName
  const builderDocs = buildersSnap.docs.map(
    (d) => ({ id: d.id, ...d.data() } as BuilderProfileRecord & { id: string })
  );
  const userIds = builderDocs.map((b) => b.userId);
  const userDocs = userIds.length
    ? await db.getAll(...userIds.map((uid) => db.collection("users").doc(uid)))
    : [];
  const userMap = new Map(
    userDocs.map((d) => [d.id, d.exists ? (d.data() as { displayName?: string | null }) : null])
  );

  const builders = builderDocs
    .filter((b) => {
      const userName = (userMap.get(b.userId)?.displayName ?? "").toLowerCase();
      return (
        userName.includes(q) ||
        (b.bio ?? "").toLowerCase().includes(q) ||
        (b.focusAreas ?? []).some((a) => a.toLowerCase().includes(q)) ||
        (b.skills ?? []).some((s) => s.toLowerCase().includes(q))
      );
    })
    .slice(0, limit)
    .map((b) => ({
      ...b,
      user: () => (db ? getUserById(b.userId, db) : Promise.resolve(null)),
    }));

  return { problems, projects, builders };
}
