import { Firestore } from "firebase-admin/firestore";
import { ProjectUpdateRecord } from "../types.js";
import { listFollowedProjectIds } from "./projectFollowers.js";

function chunkArray<T>(arr: T[], size: number): T[][] {
  const chunks: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    chunks.push(arr.slice(i, i + size));
  }
  return chunks;
}

export async function getActivityFeed(
  userId: string,
  limit: number,
  offset: number,
  db: Firestore
): Promise<{ update: ProjectUpdateRecord; projectId: string }[]> {
  const followedIds = await listFollowedProjectIds(userId, db);
  if (followedIds.length === 0) return [];

  const chunks = chunkArray(followedIds, 30);

  const chunkResults = await Promise.all(
    chunks.map((chunk) =>
      db
        .collection("projectUpdates")
        .where("projectId", "in", chunk)
        .where("deletedAt", "==", null)
        .orderBy("createdAt", "desc")
        .limit(limit + offset)
        .get()
    )
  );

  const allUpdates: ProjectUpdateRecord[] = [];
  for (const snap of chunkResults) {
    for (const d of snap.docs) {
      allUpdates.push({ id: d.id, ...(d.data() as Omit<ProjectUpdateRecord, "id">) });
    }
  }

  allUpdates.sort((a, b) => (a.createdAt > b.createdAt ? -1 : 1));

  const page = allUpdates.slice(offset, offset + limit);
  return page.map((update) => ({ update, projectId: update.projectId }));
}
