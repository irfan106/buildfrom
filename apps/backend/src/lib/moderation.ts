import { Firestore } from "firebase-admin/firestore";

// Basic blocked-word list — slurs and spam triggers
const BLOCKED = new Set([
  "nigger","nigga","faggot","chink","spic","kike","wetback","tranny",
  "retard","cunt","whore","slutwhor",
  "buy followers","click here","make money fast","earn from home",
  "casino","free bitcoin","crypto giveaway",
]);

export function containsBlockedContent(text: string): boolean {
  const lower = text.toLowerCase().replace(/[^a-z0-9\s]/g, " ");
  const words = new Set(lower.split(/\s+/));
  for (const blocked of BLOCKED) {
    // Single words must match whole, or "suspicious" trips on a slur inside it.
    if (blocked.includes(" ") ? lower.includes(blocked) : words.has(blocked)) return true;
  }
  return false;
}

export async function checkRateLimit(
  userId: string,
  collection: string,
  maxPerDay: number,
  db: Firestore
): Promise<void> {
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const snap = await db
    .collection(collection)
    .where("userId", "==", userId)
    .where("createdAt", ">=", since)
    .count()
    .get();

  if (snap.data().count >= maxPerDay) {
    throw new Error(`Rate limit: max ${maxPerDay} per day`);
  }
}
