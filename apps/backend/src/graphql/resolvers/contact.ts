import type { Firestore } from "firebase-admin/firestore";
import { GraphQLError } from "graphql";
import { inBackground } from "../../lib/background.js";
import { escapeHtml, sendEmail } from "../../lib/email.js";
import { checkDailyTotal, checkText } from "../../lib/limits.js";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_PER_SENDER = 5;
const MAX_PER_DAY = 200;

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
    name: checkText(input.name, "Name", 100),
    email: checkText(input.email, "Email", 320).toLowerCase(),
    subject: checkText(input.subject, "Subject", 150, 0),
    message: checkText(input.message, "Message", 5000),
    createdAt: new Date().toISOString(),
  };

  if (!EMAIL_RE.test(doc.email)) {
    throw new GraphQLError("Enter a valid email address", { extensions: { code: "BAD_USER_INPUT" } });
  }

  if (db) {
    await checkDailyTotal("support", MAX_PER_SENDER, db, { field: "email", value: doc.email });
    await checkDailyTotal("support", MAX_PER_DAY, db);
    await db.collection("support").add(doc);
  }

  inBackground(sendEmail({
    to: "hello@buildfrom.io",
    subject: `[Contact] ${doc.subject || "General"} — ${doc.name}`,
    html: `<p><strong>From:</strong> ${escapeHtml(doc.name)} &lt;${escapeHtml(doc.email)}&gt;</p>
<p><strong>Subject:</strong> ${escapeHtml(doc.subject) || "(none)"}</p>
<hr/>
<p>${escapeHtml(doc.message).replace(/\n/g, "<br/>")}</p>`,
    text: `From: ${doc.name} <${doc.email}>\nSubject: ${doc.subject || "(none)"}\n\n${doc.message}`,
  }));

  return true;
}
