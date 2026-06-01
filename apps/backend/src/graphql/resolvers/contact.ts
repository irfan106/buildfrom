import type { Firestore } from "firebase-admin/firestore";
import { sendEmail } from "../../lib/email.js";

interface ContactInput {
  name: string;
  email: string;
  subject?: string;
  message: string;
}

export async function submitContactMessage(
  input: ContactInput,
  db: Firestore | null
): Promise<boolean> {
  const doc = {
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    subject: (input.subject ?? "").trim(),
    message: input.message.trim(),
    createdAt: new Date().toISOString(),
  };

  if (db) {
    await db.collection("support").add(doc);
  }

  sendEmail({
    to: "hello@buildfrom.io",
    subject: `[Contact] ${doc.subject || "General"} — ${doc.name}`,
    html: `<p><strong>From:</strong> ${doc.name} &lt;${doc.email}&gt;</p>
<p><strong>Subject:</strong> ${doc.subject || "(none)"}</p>
<hr/>
<p>${doc.message.replace(/\n/g, "<br/>")}</p>`,
    text: `From: ${doc.name} <${doc.email}>\nSubject: ${doc.subject || "(none)"}\n\n${doc.message}`,
  }).catch(() => {});

  return true;
}
