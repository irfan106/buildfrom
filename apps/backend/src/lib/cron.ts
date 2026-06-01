import { Firestore } from "firebase-admin/firestore";
import { sendWeeklyDigests } from "./digest.js";
import { env } from "../config/env.js";

function msUntilNextMonday9amUtc(): number {
  const now = new Date();
  const next = new Date(now);
  // Advance to next Monday (day 1), 09:00 UTC
  const daysUntilMonday = (8 - now.getUTCDay()) % 7 || 7;
  next.setUTCDate(now.getUTCDate() + daysUntilMonday);
  next.setUTCHours(9, 0, 0, 0);
  return next.getTime() - now.getTime();
}

export function startDigestCron(db: Firestore): void {
  const appUrl = env.clientUrl ?? "https://buildfrom.io";

  function schedule() {
    const delay = msUntilNextMonday9amUtc();
    const nextAt = new Date(Date.now() + delay).toISOString();
    console.log(`[digest] Next weekly digest scheduled for ${nextAt}`);

    setTimeout(async () => {
      console.log("[digest] Sending weekly digests…");
      try {
        await sendWeeklyDigests(db, appUrl);
        console.log("[digest] Weekly digests sent.");
      } catch (err) {
        console.error("[digest] Error sending weekly digests:", err);
      }
      schedule();
    }, delay);
  }

  schedule();
}
