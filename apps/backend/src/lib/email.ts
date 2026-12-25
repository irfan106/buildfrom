import { env } from "../config/env.js";

interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(opts: SendEmailOptions): Promise<void> {
  if (!env.resendApiKey) return;
  const { Resend } = await import("resend");
  const resend = new Resend(env.resendApiKey);
  await resend.emails.send({
    from: "BuildFrom <hello@buildfrom.io>",
    to: opts.to,
    subject: opts.subject,
    html: opts.html,
    text: opts.text,
  });
}

export function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
