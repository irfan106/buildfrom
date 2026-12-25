import { createHmac } from "node:crypto";
import type { Firestore } from "firebase-admin/firestore";
import { GraphQLError } from "graphql";
import { env } from "../config/env.js";

export type Sender = { userId: string | null; ip: string | null };

const PER_SENDER = 5;
// Counted apart, so visitors can never use up the messages of signed in people.
const PER_DAY = { visitors: 100, members: 200 };

/** One IPv6 customer owns a whole /64, so only that part counts. */
function network(ip: string): string {
  const address = ip.toLowerCase().replace(/^::ffff:(?=\d+\.)/, "");
  if (!address.includes(":")) return address;
  const [head, tail] = address.split("::");
  const start = head ? head.split(":") : [];
  const end = tail ? tail.split(":") : [];
  const groups = tail === undefined ? start : [...start, ...Array(Math.max(0, 8 - start.length - end.length)).fill("0"), ...end];
  return groups.slice(0, 4).map((g) => g.replace(/^0+(?=.)/, "")).join(":");
}

/** The stored key changes every day and cannot be turned back into an address. */
function senderKey(sender: Sender, day: string): string {
  const who = sender.userId ? `user ${sender.userId}` : `ip ${sender.ip ? network(sender.ip) : "unknown"}`;
  return createHmac("sha256", env.firebasePrivateKey ?? "local").update(`${day} ${who}`).digest("hex").slice(0, 32);
}

/** Counts one message, or refuses it. A transaction, so sending many at the same moment does not get around it. */
export async function useMessageQuota(kind: "contact" | "feedback", sender: Sender, db: Firestore): Promise<void> {
  const day = new Date().toISOString().slice(0, 10);
  const group = sender.userId ? "members" : "visitors";
  const counters = db.collection("messageCounters");
  const own = counters.doc(`${day}_${kind}_${senderKey(sender, day)}`);
  const total = counters.doc(`${day}_${kind}_${group}`);

  await db.runTransaction(async (tx) => {
    const [ownDoc, totalDoc] = await tx.getAll(own, total);
    const ownCount = (ownDoc.data()?.count as number) ?? 0;
    const totalCount = (totalDoc.data()?.count as number) ?? 0;
    if (ownCount >= PER_SENDER || totalCount >= PER_DAY[group]) {
      throw new GraphQLError("Too many messages today. Try again tomorrow.", { extensions: { code: "RATE_LIMITED" } });
    }
    tx.set(own, { count: ownCount + 1, day });
    tx.set(total, { count: totalCount + 1, day });
  });
}
