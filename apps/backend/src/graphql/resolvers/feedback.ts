import type { Firestore } from "firebase-admin/firestore";
import { sendEmail } from "../../lib/email.js";

interface FeedbackInput {
  type: string;
  title?: string;
  message: string;
}

export async function submitFeedback(
  input: FeedbackInput,
  userId: string | null,
  db: Firestore | null
): Promise<boolean> {
  const doc = {
    type: input.type,
    title: (input.title ?? "").trim(),
    message: input.message.trim(),
    userId: userId ?? null,
    createdAt: new Date().toISOString(),
  };

  if (db) {
    await db.collection("feedback").add(doc);
  }

  sendEmail({
    to: "hello@buildfrom.io",
    subject: `[Feedback] [${doc.type}] ${doc.title || doc.message.slice(0, 60)}`,
    html: `<p><strong>Type:</strong> ${doc.type}</p>
<p><strong>Title:</strong> ${doc.title || "(none)"}</p>
<p><strong>User:</strong> ${doc.userId ?? "anonymous"}</p>
<hr/>
<p>${doc.message.replace(/\n/g, "<br/>")}</p>`,
    text: `Type: ${doc.type}\nTitle: ${doc.title || "(none)"}\nUser: ${doc.userId ?? "anonymous"}\n\n${doc.message}`,
  }).catch(() => {});

  return true;
}
