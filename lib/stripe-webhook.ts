import { createHmac, timingSafeEqual } from "node:crypto";

const TOLERANCE_SEC = 300;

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

/**
 * Acknowledges a signed Stripe event. It stores nothing and sends nothing on:
 * Stripe is the record of payments, and analytics needs the visitor's consent.
 * 503 when the secret is missing, 400 when the signature does not match it.
 */
export async function handleStripeWebhook(
  req: Request,
  deps: { secret?: string; nowMs?: number },
): Promise<Response> {
  const secret = deps.secret?.trim() ?? "";
  if (!secret) return new Response(null, { status: 503 });

  const payload = await req.text();
  const header = req.headers.get("stripe-signature");
  if (!verifyStripeSignature(payload, header, secret, deps.nowMs)) {
    return Response.json({ error: "invalid signature" }, { status: 400 });
  }
  return new Response(null, { status: 200 });
}
