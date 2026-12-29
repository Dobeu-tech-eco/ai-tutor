import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { BOOKING_CONFIRMED_EVENT, posthogClientConfig, type PostHogClientConfig } from "@/lib/posthog";

/** Production tutorial Payment Link. */
export const SESSION_PAYMENT_LINK_ID = "plink_1UhkBmE3mTl1yIUc3vY9hsbF";

/** UUID v5 namespace for booking_confirmed. Not a secret. */
const BOOKING_UUID_NAMESPACE = "8f1c2a4e-7b3d-4e91-a6c0-4d2e8b7f1a30";

/**
 * PostHog drops a capture whose uuid is not a UUID. The same Stripe event id
 * always maps to the same UUID, so a webhook retry still dedupes.
 */
export function stripeEventUuid(eventId: string): string {
  const namespace = Buffer.from(BOOKING_UUID_NAMESPACE.replace(/-/g, ""), "hex");
  const hash = createHash("sha1").update(namespace).update(eventId, "utf8").digest();
  const bytes = Buffer.from(hash.subarray(0, 16));
  bytes[6] = (bytes[6] & 0x0f) | 0x50;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = bytes.toString("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

const TOLERANCE_SEC = 300;

/**
 * Bank debits and similar methods complete checkout unpaid and report success
 * later. The first event is then skipped as unpaid, so a sale counts once.
 */
const PAID_EVENT_TYPES = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
]);

export type BookingConfirmed = {
  eventId: string;
  sessionId: string;
  amount: number;
  timestamp: string;
};

export type BookingConfirmedCapture = {
  api_key: string;
  event: typeof BOOKING_CONFIRMED_EVENT;
  distinct_id: string;
  uuid: string;
  timestamp: string;
  properties: {
    session_id: string;
    amount: number;
    timestamp: string;
    $insert_id: string;
  };
};

/**
 * Stripe-Signature: t=<unix>,v1=<hex>. Signed payload is `${t}.${rawBody}`.
 * The signing secret is an argument. This function does not read or log it.
 */
export function verifyStripeSignature(
  payload: string,
  header: string | null,
  secret: string,
  nowMs: number = Date.now(),
): boolean {
  if (!header || !secret) return false;
  let timestamp = "";
  const signatures: string[] = [];
  for (const part of header.split(",")) {
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim();
    const value = part.slice(eq + 1).trim();
    if (key === "t") timestamp = value;
    if (key === "v1" && value) signatures.push(value);
  }
  if (!/^\d+$/.test(timestamp) || signatures.length === 0) return false;
  const age = Math.abs(nowMs / 1000 - Number(timestamp));
  if (age > TOLERANCE_SEC) return false;

  const expected = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
  const expectedBuf = Buffer.from(expected, "utf8");
  return signatures.some((sig) => {
    const got = Buffer.from(sig, "utf8");
    if (got.length !== expectedBuf.length) return false;
    return timingSafeEqual(got, expectedBuf);
  });
}

/** Pulls session id, amount, and the event timestamp. Drops currency and any customer fields. */
export function bookingConfirmedFromEvent(
  event: unknown,
  sandboxLinkId?: string,
): BookingConfirmed | null {
  if (!event || typeof event !== "object") return null;
  const record = event as Record<string, unknown>;
  const live = sandboxLinkId === undefined;
  if (record.livemode !== live) return null;
  if (typeof record.type !== "string" || !PAID_EVENT_TYPES.has(record.type)) return null;
  if (typeof record.id !== "string" || !record.id) return null;
  if (typeof record.created !== "number") return null;
  const data = record.data;
  if (!data || typeof data !== "object") return null;
  const session = (data as { object?: unknown }).object;
  if (!session || typeof session !== "object") return null;
  const checkout = session as Record<string, unknown>;
  if (checkout.object !== "checkout.session") return null;
  if (checkout.livemode !== live || checkout.payment_link !== (sandboxLinkId ?? SESSION_PAYMENT_LINK_ID)) return null;
  if (checkout.payment_status !== "paid") return null;
  if (typeof checkout.id !== "string" || !checkout.id) return null;
  if (typeof checkout.amount_total !== "number") return null;
  return {
    eventId: record.id,
    sessionId: checkout.id,
    amount: checkout.amount_total,
    timestamp: new Date(record.created * 1000).toISOString(),
  };
}

export function bookingConfirmedCapture(
  config: PostHogClientConfig,
  confirmed: BookingConfirmed,
): BookingConfirmedCapture {
  const dedupeId = stripeEventUuid(confirmed.eventId);
  return {
    api_key: config.key,
    event: BOOKING_CONFIRMED_EVENT,
    distinct_id: confirmed.sessionId,
    uuid: dedupeId,
    timestamp: confirmed.timestamp,
    properties: {
      session_id: confirmed.sessionId,
      amount: confirmed.amount,
      timestamp: confirmed.timestamp,
      $insert_id: dedupeId,
    },
  };
}

export type WebhookDeps = {
  sandboxLinkId?: string;
  secret?: string;
  posthogKey?: string;
  posthogHost?: string;
  fetchImpl?: typeof fetch;
  nowMs?: number;
};

/**
 * 503 and no capture when the webhook secret is missing.
 * 400 when a configured secret does not match the signature.
 * 200 and no capture for a valid signature when the PostHog key is missing.
 */
export async function handleStripeWebhook(req: Request, deps: WebhookDeps): Promise<Response> {
  const secret = deps.secret?.trim() ?? "";
  if (!secret) return new Response(null, { status: 503 });

  const payload = await req.text();
  const header = req.headers.get("stripe-signature");
  if (!verifyStripeSignature(payload, header, secret, deps.nowMs ?? Date.now())) {
    return Response.json({ error: "invalid signature" }, { status: 400 });
  }

  const config = posthogClientConfig({ key: deps.posthogKey, host: deps.posthogHost });
  if (!config) return new Response(null, { status: 200 });

  let event: unknown;
  try {
    event = JSON.parse(payload);
  } catch {
    return Response.json({ error: "invalid payload" }, { status: 400 });
  }

  const confirmed = bookingConfirmedFromEvent(event, deps.sandboxLinkId);
  if (!confirmed) return new Response(null, { status: 200 });

  const body = bookingConfirmedCapture(config, confirmed);
  const host = config.host.replace(/\/$/, "");
  const send = deps.fetchImpl ?? fetch;
  const res = await send(`${host}/capture/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) return Response.json({ error: "analytics unavailable" }, { status: 500 });
  return new Response(null, { status: 200 });
}
