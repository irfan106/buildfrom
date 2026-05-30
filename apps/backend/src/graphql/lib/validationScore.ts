import { Firestore } from "firebase-admin/firestore";

export function computeScore(inputs: {
  voteCount: number;
  waitlistCount: number;
  followerCount: number;
  commentCount: number;
  payIntentCount: number;
}): { total: number; voteScore: number; waitlistScore: number; engagementScore: number } {
  const log = (n: number) => Math.log10(Math.max(0, n) + 1);
  const voteScore       = Math.min(100, Math.round(log(inputs.voteCount) * 50));
  const waitlistScore   = Math.min(100, Math.round(log(inputs.waitlistCount) * 33));
  const engagementScore = Math.min(100, Math.round(
    log(inputs.followerCount + inputs.commentCount + inputs.payIntentCount * 5) * 40
  ));
  const total = Math.round(voteScore * 0.30 + waitlistScore * 0.50 + engagementScore * 0.20);
  return { total, voteScore, waitlistScore, engagementScore };
}

export async function recomputeProjectScoreAsync(
  projectId: string,
  db: Firestore
): Promise<void> {
  await db.runTransaction(async (tx) => {
    const projectRef = db.collection("projects").doc(projectId);
    const projectSnap = await tx.get(projectRef);
    if (!projectSnap.exists) return;
    const pData = projectSnap.data()!;

    let voteCount = 0;
    const ideaId: string | null = (pData.ideaId as string) ?? null;
    if (ideaId) {
      const ideaSnap = await tx.get(db.collection("ideas").doc(ideaId));
      if (ideaSnap.exists) voteCount = (ideaSnap.data()!.voteCount as number) ?? 0;
    }

    const problemSnap = await tx.get(db.collection("problems").doc(pData.problemId as string));
    const commentCount = problemSnap.exists ? ((problemSnap.data()!.commentCount as number) ?? 0) : 0;

    const inputs = {
      voteCount,
      waitlistCount: (pData.waitlistCount as number) ?? 0,
      followerCount: (pData.followerCount as number) ?? 0,
      commentCount,
      payIntentCount: (pData.payIntentCount as number) ?? 0,
    };

    const { total } = computeScore(inputs);
    tx.update(projectRef, { validationScore: total, scoreUpdatedAt: new Date().toISOString() });
  });
}
