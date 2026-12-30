import { createHmac, timingSafeEqual } from "node:crypto";

const TOLERANCE_SEC = 300;

/** Resend event types that mean a notice was accepted but not delivered. */
const ALERT_TYPES = new Set([
  "email.bounced",
  "email.complained",
  "email.delivery_delayed",
  "email.failed",
]);

/** Tags our own alert mails, so a bounced alert never raises another alert. */
export const ALERT_TAG = { name: "kind", value: "delivery-alert" };

export type DeliveryAlert = {
  type: string;
  to: string[];
  reference?: string;
  emailId?: string;
};

/**
 * Resend signs its webhooks Svix-style: each svix-signature entry is
 * `v1,` + base64(HMAC-SHA256) over `${svix-id}.${svix-timestamp}.${rawBody}`,
 * keyed by the base64-decoded part after the whsec_ prefix. The header may
 * carry several space-separated entries; any one may match. This function
 * does not read or log the secret.
 */
export function verifyResendSignature(
  payload: string,
  headers: { id: string | null; timestamp: string | null; signature: string | null },
  secret: string,
  nowMs: number = Date.now(),
): boolean {
  const { id, timestamp, signature } = headers;
  if (!id || !timestamp || !signature || !secret) return false;
  if (!/^\d+$/.test(timestamp)) return false;
  if (Math.abs(nowMs / 1000 - Number(timestamp)) > TOLERANCE_SEC) return false;

  const encoded = secret.startsWith("whsec_") ? secret.slice("whsec_".length) : secret;
  const key = Buffer.from(encoded, "base64");
  if (key.length === 0) return false;
  const expected = Buffer.from(
    createHmac("sha256", key).update(`${id}.${timestamp}.${payload}`).digest("base64"),
  );
  return signature.split(" ").some((part) => {
    if (!part.startsWith("v1,")) return false;
    const got = Buffer.from(part.slice("v1,".length).trim());
    return got.length === expected.length && timingSafeEqual(got, expected);
  });
}

/**
 * Webhook events carry tags as a key-value object; the send API takes
 * name/value pairs. Read either shape.
 */
function tagValue(tags: unknown, name: string): string | undefined {
  if (Array.isArray(tags)) {
    for (const tag of tags) {
      if (tag && typeof tag === "object" && (tag as { name?: unknown }).name === name) {
        const value = (tag as { value?: unknown }).value;
        return typeof value === "string" ? value : undefined;
      }
    }
    return undefined;
  }
  if (tags && typeof tags === "object") {
    const value = (tags as Record<string, unknown>)[name];
    return typeof value === "string" ? value : undefined;
  }
  return undefined;
}

/**
 * The alert a delivery event asks for, or null when the event reports a
 * delivery (or is one of our own alerts). Reads only the fields named here.
 */
export function alertFromEvent(payload: string): DeliveryAlert | null {
  let event: unknown;
  try {
    event = JSON.parse(payload);
  } catch {
    return null;
  }
  const record = event as { type?: unknown; data?: unknown };
  const type = typeof record?.type === "string" ? record.type : "";
  if (!ALERT_TYPES.has(type)) return null;

  const data = (record.data ?? {}) as {
    to?: unknown;
    email_id?: unknown;
    tags?: unknown;
  };
  if (tagValue(data.tags, ALERT_TAG.name) === ALERT_TAG.value) return null;

  const to = Array.isArray(data.to)
    ? data.to.filter((address): address is string => typeof address === "string")
    : typeof data.to === "string"
      ? [data.to]
      : [];
  return {
    type,
    to,
    reference: tagValue(data.tags, "reference"),
    emailId: typeof data.email_id === "string" ? data.email_id : undefined,
  };
}
