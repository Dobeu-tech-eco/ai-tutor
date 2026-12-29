import Stripe from "stripe";
import { describe, expect, it } from "vitest";
import { handleStripeWebhook, verifyStripeSignature } from "@/lib/stripe-webhook";

const FIXTURE_SECRET = "whsec_test_fixture_not_a_real_secret";
const NOW_SEC = 1_764_576_000;
const nowMs = NOW_SEC * 1000;
const EVENT_ID = "evt_test_booking_1";

const fixtureEvent = {
  id: EVENT_ID,
  object: "event",
  livemode: true,
  type: "checkout.session.completed",
  created: NOW_SEC,
  data: {
    object: {
      id: "cs_test_session_1",
      object: "checkout.session",
      livemode: true,
      payment_status: "paid",
      amount_total: 24900,
    },
  },
};

const fixturePayload = JSON.stringify(fixtureEvent);
const tamperedEvent = structuredClone(fixtureEvent);
tamperedEvent.data.object.amount_total += 100;
const tamperedPayload = JSON.stringify(tamperedEvent);

function signatureHeader(payload: string, secret = FIXTURE_SECRET): string {
  return Stripe.webhooks.generateTestHeaderString({ payload, secret, timestamp: NOW_SEC });
}

function webhookRequest(payload: string, header?: string): Request {
  return new Request("https://tutor.dobeu.net/api/stripe/webhook", {
    method: "POST",
    headers: header === undefined ? undefined : { "stripe-signature": header },
    body: payload,
  });
}

describe("Stripe webhook signature", () => {
  it("accepts a v1 signature for the raw body and rejects a wrong secret", () => {
    const header = signatureHeader(fixturePayload);
    expect(verifyStripeSignature(fixturePayload, header, FIXTURE_SECRET, nowMs)).toBe(true);
    expect(verifyStripeSignature(fixturePayload, header, "whsec_other", nowMs)).toBe(false);
    expect(verifyStripeSignature(fixturePayload, header, FIXTURE_SECRET, (NOW_SEC + 301) * 1000)).toBe(false);
  });

  it("agrees with Stripe constructEvent on the original and tampered payloads", () => {
    const header = signatureHeader(fixturePayload);
    const verifyWithStripe = (payload: string) =>
      Stripe.webhooks.constructEvent(payload, header, FIXTURE_SECRET, undefined, undefined, nowMs);

    expect(verifyWithStripe(fixturePayload)).toMatchObject({ id: EVENT_ID });
    expect(verifyStripeSignature(fixturePayload, header, FIXTURE_SECRET, nowMs)).toBe(true);
    expect(() => verifyWithStripe(tamperedPayload)).toThrow(Stripe.errors.StripeSignatureVerificationError);
    expect(verifyStripeSignature(tamperedPayload, header, FIXTURE_SECRET, nowMs)).toBe(false);
  });
});

describe("handleStripeWebhook", () => {
  it.each([undefined, "", "   "])("returns 503 when the secret is %j", async (secret) => {
    const res = await handleStripeWebhook(
      webhookRequest(fixturePayload, signatureHeader(fixturePayload)),
      { secret, nowMs },
    );
    expect(res.status).toBe(503);
  });

  it("acknowledges a signed event with an empty 200", async () => {
    const res = await handleStripeWebhook(
      webhookRequest(fixturePayload, signatureHeader(fixturePayload)),
      { secret: FIXTURE_SECRET, nowMs },
    );
    expect(res.status).toBe(200);
    expect(await res.text()).toBe("");
  });

  it.each([
    ["a tampered body", tamperedPayload, signatureHeader(fixturePayload)],
    ["a missing signature header", fixturePayload, undefined],
    ["a signature made with the wrong secret", fixturePayload, signatureHeader(fixturePayload, "whsec_wrong")],
  ])("returns 400 for %s", async (_scenario, payload, header) => {
    const res = await handleStripeWebhook(webhookRequest(payload, header), { secret: FIXTURE_SECRET, nowMs });
    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid signature" });
  });
});
