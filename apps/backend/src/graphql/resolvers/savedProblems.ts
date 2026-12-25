import { Firestore } from "firebase-admin/firestore";
import { getProblem } from "./problems.js";

const COLLECTION = "savedProblems";

type SavedProblemRecord = { userId: string; problemId: string; createdAt: string };

async function listSaved(userId: string, db: Firestore): Promise<SavedProblemRecord[]> {
  const snap = await db.collection(COLLECTION).where("userId", "==", userId).limit(200).get();
  return snap.docs
    .map((d) => d.data() as SavedProblemRecord)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listSavedProblemIds(userId: string, db: Firestore): Promise<string[]> {
  return (await listSaved(userId, db)).map((s) => s.problemId);
}

export async function listSavedProblems(userId: string, db: Firestore) {
  const ids = await listSavedProblemIds(userId, db);
  const problems = await Promise.all(ids.map((id) => getProblem(id, userId, db)));
  return problems.filter((p) => p !== null);
}

/** Saves the problem, or removes it if already saved. Returns the new saved state. */
export async function toggleSavedProblem(problemId: string, userId: string, db: Firestore): Promise<boolean> {
  const ref = db.collection(COLLECTION).doc(`${userId}_${problemId}`);
  return db.runTransaction(async (tx) => {
    const [saved, problem] = await Promise.all([
      tx.get(ref),
      tx.get(db.collection("problems").doc(problemId)),
    ]);
    if (saved.exists) {
      tx.delete(ref);
      return false;
    }
    if (!problem.exists) throw new Error("Problem not found");
    tx.set(ref, { userId, problemId, createdAt: new Date().toISOString() });
    return true;
  });
}
