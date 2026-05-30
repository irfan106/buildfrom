/**
 * Backfills followerCount / updateCount / lastUpdateAt on existing projects.
 *
 * Run from apps/backend/ so dotenv finds .env:
 *   cd apps/backend && npx tsx scripts/backfill-project-counters.ts
 *
 * Dry-run (no writes):
 *   DRY_RUN=1 npx tsx scripts/backfill-project-counters.ts
 */
import { firebase } from "../src/lib/firebase.js";

const DRY_RUN = process.env.DRY_RUN === "1";
const BATCH_SIZE = 499; // Firestore batch limit is 500

async function backfill() {
  if (!firebase.db) {
    throw new Error(
      "Firebase not configured — ensure .env is present and run from apps/backend/"
    );
  }

  const snap = await firebase.db.collection("projects").get();
  console.log(`Found ${snap.docs.length} project(s).`);

  const toUpdate: { ref: FirebaseFirestore.DocumentReference; patch: Record<string, unknown> }[] = [];

  for (const doc of snap.docs) {
    const data = doc.data();
    const patch: Record<string, unknown> = {};
    if (data.followerCount === undefined) patch.followerCount = 0;
    if (data.updateCount === undefined) patch.updateCount = 0;
    if (data.lastUpdateAt === undefined) patch.lastUpdateAt = null;
    if (Object.keys(patch).length > 0) {
      toUpdate.push({ ref: doc.ref, patch });
    }
  }

  console.log(`${toUpdate.length} project(s) need backfill.`);

  if (DRY_RUN) {
    console.log("DRY_RUN=1 — no writes performed.");
    return;
  }

  // Chunk into batches of BATCH_SIZE (Firestore hard cap: 500)
  for (let i = 0; i < toUpdate.length; i += BATCH_SIZE) {
    const chunk = toUpdate.slice(i, i + BATCH_SIZE);
    const batch = firebase.db.batch();
    for (const { ref, patch } of chunk) {
      batch.update(ref, patch);
    }
    await batch.commit();
    console.log(`Committed batch ${Math.floor(i / BATCH_SIZE) + 1} (${chunk.length} writes).`);
  }

  console.log(`Done. Backfilled ${toUpdate.length} project(s).`);
}

backfill()
  .then(() => process.exit(0))
  .catch((e) => { console.error(e); process.exit(1); });
