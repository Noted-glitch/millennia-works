import { NextResponse } from "next/server";
import { getAdminDb } from "@/lib/firebase-admin";

// firebase-admin needs the Node runtime, matching the upload route.
export const runtime = "nodejs";

/**
 * Enquiry alert route.
 *
 * The contact form saves the enquiry to Firestore first, then calls this
 * route with the saved document id. This route reads that document back
 * with the admin SDK, so only a real saved enquiry can trigger an alert,
 * and it marks the document once alerted so repeat calls send nothing.
 *
 * Alert delivery is configured entirely through environment variables.
 * Set either the email route or the webhook route in Vercel:
 *
 * Email route, using Resend over plain HTTPS with no extra package:
 *   RESEND_API_KEY        Resend API key. The free tier is enough here.
 *   INQUIRY_ALERT_FROM    Sender on a domain verified in Resend, for
 *                         example alerts@millenniaworks.com once the
 *                         domain records are added in Resend.
 *   INQUIRY_ALERT_TO      Inbox that should receive the alert.
 *
 * Webhook route, for a chat or automation endpoint that accepts JSON:
 *   INQUIRY_ALERT_WEBHOOK_URL
 *
 * The admin SDK also needs FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL
 * and FIREBASE_PRIVATE_KEY, which the site already uses for server
 * metadata. Until these variables are set, this route reports that the
 * alert is not configured and the enquiry simply stays saved as before.
 * No secret values live in code, and enquiry contents are never logged.
 */
export async function POST(request: Request) {
  let body: { inquiryId?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const inquiryId = body.inquiryId;
  if (typeof inquiryId !== "string" || !inquiryId || inquiryId.length > 200) {
    return NextResponse.json({ error: "Missing inquiry id." }, { status: 400 });
  }

  const resendKey = process.env.RESEND_API_KEY;
  const alertFrom = process.env.INQUIRY_ALERT_FROM;
  const alertTo = process.env.INQUIRY_ALERT_TO;
  const webhookUrl = process.env.INQUIRY_ALERT_WEBHOOK_URL;
  const emailConfigured = Boolean(resendKey && alertFrom && alertTo);
  const webhookConfigured = Boolean(webhookUrl);

  if (!emailConfigured && !webhookConfigured) {
    return NextResponse.json({ alerted: false, configured: false });
  }

  const db = getAdminDb();
  if (!db) {
    console.warn("Inquiry alert skipped. Firebase admin is not configured.");
    return NextResponse.json({ alerted: false, configured: false });
  }

  const ref = db.collection("inquiries").doc(inquiryId);
  const snap = await ref.get();
  if (!snap.exists) {
    return NextResponse.json({ error: "Inquiry not found." }, { status: 404 });
  }
  const inquiry = snap.data() || {};
  if (inquiry.alertSentAt) {
    return NextResponse.json({ alerted: false, configured: true, duplicate: true });
  }

  const name = String(inquiry.name || "Website visitor").slice(0, 200);
  const email = String(inquiry.email || "").slice(0, 200);
  const projectType = String(inquiry.projectType || "General enquiry").slice(0, 200);
  const message = String(inquiry.message || "").slice(0, 4000);
  const subject = `New Millennia Works enquiry. ${projectType}. ${name}`;
  const text = [
    "A new enquiry just arrived through millenniaworks.com.",
    "",
    `Name: ${name}`,
    `Email: ${email}`,
    `Service: ${projectType}`,
    "",
    message,
    "",
    "Reply to the client by email, and see the saved enquiry in the site admin under inquiries.",
  ].join("\n");

  try {
    if (emailConfigured) {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: alertFrom,
          to: [alertTo],
          reply_to: email || undefined,
          subject,
          text,
        }),
      });
      if (!response.ok) {
        console.error("Inquiry alert email failed with status", response.status);
        return NextResponse.json({ alerted: false, configured: true }, { status: 502 });
      }
    } else if (webhookUrl) {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject, text, name, email, projectType }),
      });
      if (!response.ok) {
        console.error("Inquiry alert webhook failed with status", response.status);
        return NextResponse.json({ alerted: false, configured: true }, { status: 502 });
      }
    }
  } catch (err) {
    console.error("Inquiry alert failed.", err instanceof Error ? err.message : "Unknown error");
    return NextResponse.json({ alerted: false, configured: true }, { status: 502 });
  }

  await ref.update({ alertSentAt: Date.now() });
  return NextResponse.json({ alerted: true, configured: true });
}
