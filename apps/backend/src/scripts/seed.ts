import { firebase } from "../lib/firebase.js";
import { sampleDocs } from "./sampleDocs.js";

/** Writes the sample data. Running it again replaces the same documents and leaves everything else alone. */
async function seed() {
  const { db } = firebase;
  if (!db) throw new Error("Add the Firebase values to apps/backend/.env first");

  const docs = [...sampleDocs()];
  for (let i = 0; i < docs.length; i += 400) {
    const batch = db.batch();
    for (const [path, data] of docs.slice(i, i + 400)) batch.set(db.doc(path), data);
    await batch.commit();
  }
  const counts: Record<string, number> = {};
  for (const [path] of docs) {
    const parts = path.split("/");
    const name = parts[parts.length - 2];
    counts[name] = (counts[name] ?? 0) + 1;
  }
  console.table(counts);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
