// Resend delivery webhook — tells the owner when a notice was accepted by the
// mail service but not delivered (bounce, delay, failure, complaint).
import { Resend } from "resend";
import {
  ALERT_TAG,
  alertFromEvent,
  verifyResendSignature,
  type DeliveryAlert,
} from "@/lib/resend-webhook";

export const runtime = "nodejs";

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * The alert is an email to the owner inbox, tagged so its own bounce never
 * alerts again, keyed by the mail id so a redelivered event alerts once.
 * Without mail configuration the server log is the alert.
 */
async function notifyOwner(alert: DeliveryAlert): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.BOOKING_FROM_EMAIL;
  const to = process.env.BOOKING_TO_EMAIL;
  if (!apiKey || !from || !to) return;

  const subject = `Delivery alert: a notice was not delivered (${alert.type.replace(/[\r\n\t]+/g, " ")})`;
  const html = `<h2>Delivery alert</h2>
    <p>The mail service accepted a message but did not deliver it.</p>
    <p><strong>Event:</strong> ${escapeHtml(alert.type)}</p>
    <p><strong>To:</strong> ${alert.to.map(escapeHtml).join(", ") || "unknown"}</p>
    ${alert.reference ? `<p><strong>Reference:</strong> ${escapeHtml(alert.reference)}</p>` : ""}
    ${alert.emailId ? `<p><strong>Mail id:</strong> ${escapeHtml(alert.emailId)}</p>` : ""}
    <p>If this was a session request notice, it may never have reached the booking inbox.</p>`;
  const { error } = await new Resend(apiKey).emails.send(
    { from, to, subject, html, tags: [ALERT_TAG] },
    ...(alert.emailId ? [{ idempotencyKey: `alert/${alert.emailId}` }] : []),
  );
  if (error) console.error("delivery alert mail not sent:", error);
}

export async function POST(req: Request): Promise<Response> {
  // Like the Stripe webhook: 503 when the signing secret is missing.
  const secret = process.env.RESEND_WEBHOOK_SECRET?.trim() ?? "";
  if (!secret) return new Response(null, { status: 503 });

  const payload = await req.text();
  if (
    !verifyResendSignature(
      payload,
      {
        id: req.headers.get("svix-id"),
        timestamp: req.headers.get("svix-timestamp"),
        signature: req.headers.get("svix-signature"),
      },
      secret,
    )
  ) {
    return Response.json({ error: "invalid signature" }, { status: 400 });
  }

  // Always ack a valid event, even when the alert cannot be sent: resending
  // the event cannot fix a dead inbox. The alert is the owner mail plus the log.
  const alert = alertFromEvent(payload);
  if (alert) {
    console.error("delivery alert:", JSON.stringify(alert));
    try {
      await notifyOwner(alert);
    } catch (err) {
      console.error("delivery alert failed:", err);
    }
  }
  return new Response(null, { status: 200 });
}
