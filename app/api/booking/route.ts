// Booking endpoint — validates the request and emails a notification via Resend.
import { createHash, randomUUID } from "node:crypto";
import { Resend } from "resend";
import { bookingRequestSchema } from "@/lib/validation";
import { isPreviewDeployment, isTestModePaymentLink } from "@/lib/payment-link";
import { checkRateLimit, clientIp } from "@/lib/ratelimit";

export const runtime = "nodejs";

function json(
  status: number,
  body: unknown,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...extraHeaders },
  });
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function digest(value: unknown): string {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex");
}

/**
 * Appears in the owner's notice and on the Stripe checkout. Shows no visitor details.
 * The same seed gives the same reference.
 */
function toReference(seed: string): string {
  return `LWD-${seed.slice(0, 8).toUpperCase()}`;
}

/** Bare addresses, so "Name <a@b.com>" and "a@b.com" count as the same inbox. */
function addresses(value: string | undefined): string[] {
  return value?.toLowerCase().match(/[^\s<>,;"]+@[^\s<>,;"]+/g) ?? [];
}

/**
 * Where the notice goes. A preview, or any run outside production with a test
 * payment link, uses its own inbox. A preview also needs the test link. If either
 * is missing there is no recipient, so the form stops before checkout.
 */
function noticeRecipient(req: Request): string | undefined {
  const to = process.env.BOOKING_TO_EMAIL;
  if (process.env.VERCEL_ENV?.trim() === "production") return to;
  if (!isTestModePaymentLink(process.env.NEXT_PUBLIC_SESSION_PAYMENT_LINK?.trim() ?? "")) {
    return isPreviewDeployment(process.env.VERCEL_ENV, req.headers.get("host")) ? undefined : to;
  }
  const sandbox = process.env.BOOKING_SANDBOX_TO_EMAIL?.trim();
  const owner = addresses(to);
  return addresses(sandbox).some((address) => owner.includes(address)) ? undefined : sandbox;
}

/** The booking form always sends JSON and says so. */
function isJson(req: Request): boolean {
  const type = req.headers.get("content-type") ?? "";
  return type.split(";")[0].trim().toLowerCase() === "application/json";
}

export async function POST(req: Request): Promise<Response> {
  // Before the rate limit, so a refused request does not use up a visitor's tries.
  if (!isJson(req)) return json(400, { error: "Request body must be valid JSON" });

  // Rate limit next — cheapest rejection path, before any parsing work.
  const rl = await checkRateLimit(`booking:${clientIp(req)}`, {
    limit: 5,
    windowMs: 300_000,
  });
  if (!rl.ok) {
    return json(
      429,
      {
        error: "Too many requests — give it a moment.",
        retryAfterSec: rl.retryAfterSec,
      },
      { "Retry-After": String(Math.max(1, rl.retryAfterSec)) },
    );
  }

  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return json(400, { error: "Request body must be valid JSON" });
  }

  const parsed = bookingRequestSchema.safeParse(payload);
  if (!parsed.success) {
    return json(400, {
      error: "Invalid request",
      details: parsed.error.flatten().fieldErrors,
    });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.BOOKING_FROM_EMAIL;
  const to = noticeRecipient(req);
  if (!apiKey || !from || !to) {
    return json(503, { error: "Booking is not configured yet" });
  }

  // The hidden field was filled, so no notice goes out. The status says success, but
  // nothing confirms a booking: the form shows its email address instead of checkout,
  // so a real person never pays for a request nobody received.
  if (parsed.data.company) {
    return json(200, {});
  }

  const { name, email, goal, attemptId } = parsed.data;
  // A retry of the same request keeps its reference. A changed request does not.
  const reference = toReference(attemptId ? digest([attemptId, name, email, goal]) : randomUUID());

  try {
    const resend = new Resend(apiKey);
    const message = {
      from,
      to,
      replyTo: email,
      // Strip control characters so a crafted name can't tamper with the subject.
      subject: `New Learn with Dobeu session request from ${name.replace(/[\r\n\t]+/g, " ")}`,
      html: `<h2>New Learn with Dobeu session request</h2>
        <p><strong>Name:</strong> ${escapeHtml(name)}</p>
        <p><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p><strong>Goal:</strong></p>
        <p>${escapeHtml(goal)}</p>
        <p><strong>Reference:</strong> ${reference}</p>
        <p><strong>Payment:</strong> not confirmed by this email. Check Stripe for a paid checkout with this reference before you schedule.</p>`,
      // Lets the delivery webhook name this notice when it is not delivered.
      tags: [{ name: "reference", value: reference }],
    };
    // Resend answers a repeated key with the first result and sends nothing new (24 hours).
    // The key covers the whole message, so different content or recipients never share one.
    // While the first send is still running it answers with an error: nothing is confirmed.
    const { error } = await resend.emails.send(
      message,
      ...(attemptId ? [{ idempotencyKey: `booking/${digest([attemptId, message])}` }] : []),
    );

    if (error) {
      console.error("resend error:", error);
      return json(502, { error: "Could not send your request. Please retry." });
    }
    return json(200, { ok: true, reference });
  } catch (err) {
    console.error("booking error:", err);
    return json(500, { error: "Unexpected error. Please retry." });
  }
}
