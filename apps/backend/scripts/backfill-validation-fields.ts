/**
 * Backfills waitlistCount / payIntentCount / validationScore / scoreUpdatedAt on existing projects.
 *
 * Run from apps/backend/ so dotenv finds .env:
 *   cd apps/backend && npx tsx scripts/backfill-validation-fields.ts
 *
 * Dry-run (no writes):
 *   DRY_RUN=1 npx tsx scripts/backfill-validation-fields.ts
 */
import { firebase } from "../src/lib/firebase.js";
import { computeScore } from "../src/graphql/lib/validationScore.js";

const DRY_RUN = process.env.DRY_RUN === "1";
const BATCH_SIZE = 499;

async function backfill() {
  if (!firebase.db) {
    throw new Error("Firebase not configured — ensure .env is present and run from apps/backend/");
  }
  const db = firebase.db;

  const projectsSnap = await db.collection("projects").get();
  console.log(`Found ${projectsSnap.docs.length} project(s).`);

  const patches: { ref: FirebaseFirestore.DocumentReference; patch: Record<string, unknown> }[] = [];

  for (const doc of projectsSnap.docs) {
    const data = doc.data();

    const ideaId: string | null = data.ideaId ?? null;
    const problemId: string = data.problemId;

    const [ideaSnap, problemSnap] = await Promise.all([
      ideaId ? db.collection("ideas").doc(ideaId).get() : Promise.resolve(null),
      db.collection("problems").doc(problemId).get(),
    ]);

    const inputs = {
      voteCount: ideaSnap?.exists ? ((ideaSnap.data()!.voteCount as number) ?? 0) : 0,
      waitlistCount: (data.waitlistCount as number) ?? 0,
      followerCount: (data.followerCount as number) ?? 0,
      commentCount: problemSnap.exists ? ((problemSnap.data()!.commentCount as number) ?? 0) : 0,
      payIntentCount: (data.payIntentCount as number) ?? 0,
    };

    const score = computeScore(inputs);
    const patch: Record<string, unknown> = {};

    if (data.waitlistCount === undefined) patch.waitlistCount = 0;
    if (data.payIntentCount === undefined) patch.payIntentCount = 0;
    patch.validationScore = score.total;
    patch.scoreUpdatedAt = new Date().toISOString();

    patches.push({ ref: doc.ref, patch });
  }

  console.log(`${patches.length} project(s) need backfill.`);

  if (DRY_RUN) {
    console.log("DRY_RUN=1 — no writes performed.");
    return;
  }

  for (let i = 0; i < patches.length; i += BATCH_SIZE) {
    const chunk = patches.slice(i, i + BATCH_SIZE);
    const batch = db.batch();
    for (const { ref, patch } of chunk) {
      batch.update(ref, patch);
    }
    await batch.commit();
    console.log(`Committed batch ${Math.floor(i / BATCH_SIZE) + 1} (${chunk.length} writes).`);
  }

  console.log(`Done. Backfilled ${patches.length} project(s).`);
}

backfill()
  .then(() => process.exit(0))
  .catch((e) => { console.error(e); process.exit(1); });
