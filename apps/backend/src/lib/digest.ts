import { Firestore } from "firebase-admin/firestore";
import { sendEmail } from "./email.js";
import { DEFAULT_NOTIF_PREFS, UserRecord, NotificationPrefsRecord } from "../graphql/types.js";
import { trendingProblems } from "../graphql/resolvers/problems.js";
import type { ProjectUpdateRecord, ProblemRecord } from "../graphql/types.js";

type TrendingItem = {
  id: string;
  title: string;
  description: string;
  category: string | null;
  validationCount: number;
  commentCount: number;
};

type UpdateItem = {
  title: string;
  body: string;
  projectTitle: string;
  projectId: string;
  createdAt: string;
};

async function getFollowedProjectUpdates(
  userId: string,
  db: Firestore,
  since: Date
): Promise<UpdateItem[]> {
  const followSnap = await db
    .collection("projectFollowers")
    .where("userId", "==", userId)
    .limit(30)
    .get();

  if (followSnap.empty) return [];

  const projectIds = followSnap.docs.map((d) => d.data().projectId as string);
  const updates: UpdateItem[] = [];

  await Promise.all(
    projectIds.map(async (projectId) => {
      const [projectDoc, updatesSnap] = await Promise.all([
        db.collection("projects").doc(projectId).get(),
        db
          .collection("projectUpdates")
          .where("projectId", "==", projectId)
          .where("createdAt", ">=", since.toISOString())
          .orderBy("createdAt", "desc")
          .limit(2)
          .get(),
      ]);
      if (!projectDoc.exists) return;
      const projectTitle = (projectDoc.data() as { title: string }).title;
      for (const doc of updatesSnap.docs) {
        const u = doc.data() as ProjectUpdateRecord;
        if (u.deletedAt) continue;
        updates.push({
          title: u.title,
          body: u.body.slice(0, 200),
          projectTitle,
          projectId,
          createdAt: u.createdAt,
        });
      }
    })
  );

  updates.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return updates.slice(0, 5);
}

function buildDigestHtml(
  displayName: string,
  trending: TrendingItem[],
  updates: UpdateItem[],
  appUrl: string
): string {
  const trendingRows = trending
    .map(
      (p) => `
    <tr>
      <td style="padding:12px 0;border-bottom:1px solid #e8f0e4;">
        <a href="${appUrl}/problems/${p.id}" style="font-family:Georgia,serif;font-size:15px;font-weight:600;color:#2c3a2c;text-decoration:none;display:block;margin-bottom:4px;">${escHtml(p.title)}</a>
        <span style="font-size:12px;color:#6b7f6b;">${p.category ? escHtml(p.category) + " · " : ""}▲ ${p.validationCount} validations · ${p.commentCount} comments</span>
      </td>
    </tr>`
    )
    .join("");

  const updatesSection =
    updates.length > 0
      ? `
  <tr><td style="padding:28px 0 8px;">
    <h2 style="font-family:Georgia,serif;font-size:18px;color:#2c3a2c;margin:0 0 4px;">Projects you follow</h2>
    <p style="font-size:13px;color:#6b7f6b;margin:0;">Recent updates from builders you're watching.</p>
  </td></tr>
  ${updates
    .map(
      (u) => `
  <tr><td style="padding:12px 0;border-bottom:1px solid #e8f0e4;">
    <a href="${appUrl}/projects/${u.projectId}" style="font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:#6b8f71;text-decoration:none;">${escHtml(u.projectTitle)}</a>
    <div style="font-family:Georgia,serif;font-size:14px;font-weight:600;color:#2c3a2c;margin:4px 0 2px;">${escHtml(u.title)}</div>
    <div style="font-size:13px;color:#5a6b5a;line-height:1.5;">${escHtml(u.body)}${u.body.length >= 200 ? "…" : ""}</div>
  </td></tr>`
    )
    .join("")}`
      : "";

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#fffef6;font-family:Inter,system-ui,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#fffef6;">
    <tr><td align="center" style="padding:32px 16px;">
      <table width="100%" style="max-width:560px;background:#ffffff;border-radius:16px;border:1px solid #e0e8dc;overflow:hidden;">

        <!-- Header -->
        <tr><td style="background:#2c3a2c;padding:28px 32px;">
          <div style="font-family:Georgia,serif;font-size:22px;font-weight:700;color:#fefae0;letter-spacing:-.02em;">BuildFrom</div>
          <div style="font-size:12px;color:#a3b89a;margin-top:4px;letter-spacing:.06em;text-transform:uppercase;">Weekly Digest</div>
        </td></tr>

        <!-- Greeting -->
        <tr><td style="padding:28px 32px 0;">
          <h1 style="font-family:Georgia,serif;font-size:20px;color:#2c3a2c;margin:0 0 8px;">Hey ${escHtml(displayName)},</h1>
          <p style="font-size:14px;color:#5a6b5a;line-height:1.6;margin:0;">Here's what's trending on BuildFrom this week — validated problems worth building around and updates from builders you follow.</p>
        </td></tr>

        <!-- Trending -->
        <tr><td style="padding:24px 32px 0;">
          <h2 style="font-family:Georgia,serif;font-size:18px;color:#2c3a2c;margin:0 0 4px;">Trending problems</h2>
          <p style="font-size:13px;color:#6b7f6b;margin:0 0 8px;">Ranked by community signal this week.</p>
          <table width="100%" cellpadding="0" cellspacing="0">
            ${trendingRows}
          </table>
        </td></tr>

        ${updatesSection ? `<tr><td style="padding:0 32px;">${updatesSection}</td></tr>` : ""}

        <!-- CTA -->
        <tr><td style="padding:28px 32px;">
          <a href="${appUrl}/feed" style="display:inline-block;background:#6b8f71;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none;padding:10px 24px;border-radius:999px;">Browse the feed →</a>
        </td></tr>

        <!-- Footer -->
        <tr><td style="background:#f5f8f3;padding:20px 32px;border-top:1px solid #e0e8dc;">
          <p style="font-size:12px;color:#8a9e8a;margin:0;line-height:1.6;">
            You're receiving this because you opted into weekly digests on BuildFrom.<br>
            <a href="${appUrl}/me/settings" style="color:#6b8f71;">Manage notification settings</a>
          </p>
        </td></tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function escHtml(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export async function sendWeeklyDigests(db: Firestore, appUrl: string): Promise<void> {
  const usersSnap = await db.collection("users").get();
  const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const trending = await trendingProblems(5, null, db);
  const trendingItems: TrendingItem[] = trending.map((p) => ({
    id: p.id,
    title: p.title,
    description: p.description,
    category: p.category ?? null,
    validationCount: p.validationCount,
    commentCount: p.commentCount,
  }));

  if (trendingItems.length === 0) return;

  const jobs = usersSnap.docs.map(async (doc) => {
    const data = doc.data() as UserRecord;
    const prefs: NotificationPrefsRecord = { ...DEFAULT_NOTIF_PREFS, ...(data.notificationPrefs ?? {}) };
    if (!prefs.weeklyDigest) return;
    if (!data.email) return;

    const updates = await getFollowedProjectUpdates(doc.id, db, since);

    const html = buildDigestHtml(
      data.displayName ?? "there",
      trendingItems,
      updates,
      appUrl
    );

    await sendEmail({
      to: data.email,
      subject: "Your BuildFrom weekly digest",
      html,
      text: `Top problems this week on BuildFrom:\n\n${trendingItems.map((p, i) => `${i + 1}. ${p.title} (▲${p.validationCount})`).join("\n")}\n\nBrowse: ${appUrl}/feed\n\nUnsubscribe: ${appUrl}/me/settings`,
    });
  });

  await Promise.allSettled(jobs);
}
