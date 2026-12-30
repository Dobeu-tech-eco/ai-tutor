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
 * Resend signs its webhooks Svix-style: v1=base64(HMAC-SHA256) over
 * `${svix-id}.${svix-timestamp}.${rawBody}`. The whsec_ prefix is not part of
 * the key. The signature header may carry several space-separated v1 values.
 * This function does not read or log the secret.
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

  const key = secret.startsWith("whsec_") ? secret.slice("whsec_".length) : secret;
  const expected = createHmac("sha256", key).update(`${id}.${timestamp}.${payload}`).digest();
  return signature.split(" ").some((part) => {
    const eq = part.indexOf("=");
    if (eq === -1 || part.slice(0, eq).trim() !== "v1") return false;
    const got = Buffer.from(part.slice(eq + 1).trim(), "base64");
    return got.length === expected.length && timingSafeEqual(got, expected);
  });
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
  const tags = (Array.isArray(data.tags) ? data.tags : []) as { name?: unknown; value?: unknown }[];
  if (tags.some((tag) => tag?.name === ALERT_TAG.name && tag?.value === ALERT_TAG.value)) return null;

  const to = Array.isArray(data.to)
    ? data.to.filter((address): address is string => typeof address === "string")
    : typeof data.to === "string"
      ? [data.to]
      : [];
  const referenceTag = tags.find((tag) => tag?.name === "reference");
  return {
    type,
    to,
    reference: typeof referenceTag?.value === "string" ? referenceTag.value : undefined,
    emailId: typeof data.email_id === "string" ? data.email_id : undefined,
  };
}
