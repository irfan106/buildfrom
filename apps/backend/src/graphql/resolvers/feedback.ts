import type { Firestore } from "firebase-admin/firestore";
import { inBackground } from "../../lib/background.js";
import { escapeHtml, sendEmail } from "../../lib/email.js";
import { checkText } from "../../lib/limits.js";
import { useMessageQuota, type Sender } from "../../lib/messageQuota.js";

interface FeedbackInput {
  type: string;
  title?: string;
  message: string;
}

export async function submitFeedback(
  input: FeedbackInput,
  sender: Sender,
  db: Firestore | null
): Promise<boolean> {
  const doc = {
    type: checkText(input.type, "Type", 40),
    title: checkText(input.title, "Title", 150, 0),
    message: checkText(input.message, "Details", 5000),
    userId: sender.userId,
    createdAt: new Date().toISOString(),
  };

  if (db) {
    await useMessageQuota("feedback", sender, db);
    await db.collection("feedback").add(doc);
  }

  inBackground(sendEmail({
    to: "hello@buildfrom.io",
    subject: `[Feedback] [${doc.type}] ${doc.title || doc.message.slice(0, 60)}`,
    html: `<p><strong>Type:</strong> ${escapeHtml(doc.type)}</p>
<p><strong>Title:</strong> ${escapeHtml(doc.title) || "(none)"}</p>
<p><strong>User:</strong> ${doc.userId ?? "anonymous"}</p>
<hr/>
<p>${escapeHtml(doc.message).replace(/\n/g, "<br/>")}</p>`,
    text: `Type: ${doc.type}\nTitle: ${doc.title || "(none)"}\nUser: ${doc.userId ?? "anonymous"}\n\n${doc.message}`,
  }));

  return true;
}
