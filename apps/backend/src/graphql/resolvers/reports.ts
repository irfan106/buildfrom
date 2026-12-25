import { Firestore } from "firebase-admin/firestore";
import { checkText } from "../../lib/limits.js";

export type ReportTargetType = "PROBLEM" | "IDEA" | "COMMENT" | "PROJECT" | "BUILDER_PROFILE";

export type ReportReason =
  | "SPAM"
  | "HARASSMENT"
  | "HATE_SPEECH"
  | "MISINFORMATION"
  | "INAPPROPRIATE_CONTENT"
  | "COPYRIGHT"
  | "OTHER";

export type ReportRecord = {
  id: string;
  reporterId: string;
  targetType: ReportTargetType;
  targetId: string;
  reason: ReportReason;
  notes: string | null;
  status: "PENDING" | "REVIEWED" | "DISMISSED";
  createdAt: string;
};

export async function reportContent(
  reporterId: string,
  targetType: ReportTargetType,
  targetId: string,
  reason: ReportReason,
  notes: string | null,
  db: Firestore
): Promise<boolean> {
  // One report per (reporter, target) — silently deduplicate
  const existingSnap = await db
    .collection("reports")
    .where("reporterId", "==", reporterId)
    .where("targetId", "==", targetId)
    .limit(1)
    .get();

  if (!existingSnap.empty) return true;

  const record: Omit<ReportRecord, "id"> = {
    reporterId,
    targetType,
    targetId,
    reason,
    notes: checkText(notes, "Notes", 1000, 0) || null,
    status: "PENDING",
    createdAt: new Date().toISOString(),
  };

  await db.collection("reports").add(record);
  return true;
}
