import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import { BOOKING_CONFIRMED_EVENT } from "@/lib/posthog";
import {
  bookingConfirmedCapture,
  bookingConfirmedFromEvent,
  handleStripeWebhook,
  SESSION_PAYMENT_LINK_ID,
  stripeEventUuid,
  verifyStripeSignature,
  type BookingConfirmed,
} from "@/lib/stripe-webhook";

const FIXTURE_SECRET = "whsec_test_fixture_not_a_real_secret";
const NOW_SEC = 1_764_576_000;
const EVENT_ID = "evt_test_booking_1";
const SESSION_ID = "cs_test_session_1";

const fixtureEvent = {
  id: EVENT_ID,
  object: "event",
  type: "checkout.session.completed",
  created: NOW_SEC,
  data: {
    object: {
      id: SESSION_ID,
      object: "checkout.session",
      payment_link: SESSION_PAYMENT_LINK_ID,
      payment_status: "paid",
      amount_total: 24900,
      currency: "usd",
      customer_details: {
        email: "should-not-send@example.com",
        name: "Should Not Send",
      },
      payment_method_types: ["card"],
    },
  },
};

function signedRequest(event: unknown, secret = FIXTURE_SECRET, timestamp = NOW_SEC): Request {
  const payload = JSON.stringify(event);
  const signature = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex");
  return new Request("https://tutor.dobeu.net/api/stripe/webhook", {
    method: "POST",
    headers: { "stripe-signature": `t=${timestamp},v1=${signature}` },
    body: payload,
  });
}

const posthogEnv = {
  posthogKey: "phc_public_test",
  posthogHost: "https://us.i.posthog.com",
  nowMs: NOW_SEC * 1000,
};

describe("Stripe webhook signature", () => {
  it("accepts a v1 signature for the raw body and rejects a wrong secret", () => {
    const payload = JSON.stringify(fixtureEvent);
    const signature = createHmac("sha256", FIXTURE_SECRET).update(`${NOW_SEC}.${payload}`).digest("hex");
    const header = `t=${NOW_SEC},v1=${signature}`;
    expect(verifyStripeSignature(payload, header, FIXTURE_SECRET, NOW_SEC * 1000)).toBe(true);
    expect(verifyStripeSignature(payload, header, "whsec_other", NOW_SEC * 1000)).toBe(false);
    expect(verifyStripeSignature(payload, header, FIXTURE_SECRET, (NOW_SEC + 301) * 1000)).toBe(false);
  });
});

describe("booking_confirmed payload", () => {
  it("keeps the session id, amount, and timestamp, and drops currency and customer data", () => {
    const confirmed = bookingConfirmedFromEvent(fixtureEvent);
    expect(confirmed).toEqual({
      eventId: EVENT_ID,
      sessionId: SESSION_ID,
      amount: 24900,
      timestamp: new Date(NOW_SEC * 1000).toISOString(),
    });
    const capture = bookingConfirmedCapture(
      {
        key: "phc_public_test",
        host: "https://us.i.posthog.com",
        mask_all_inputs: true,
        disable_session_recording: true,
      },
      confirmed as BookingConfirmed,
    );
    expect(capture.event).toBe(BOOKING_CONFIRMED_EVENT);
    expect(capture.uuid).toBe(stripeEventUuid(EVENT_ID));
    expect(capture.uuid).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(capture.properties.$insert_id).toBe(capture.uuid);
    expect(capture.properties).toEqual({
      session_id: SESSION_ID,
      amount: 24900,
      timestamp: capture.timestamp,
      $insert_id: capture.uuid,
    });
    expect(capture.distinct_id).toBe(SESSION_ID);
    const encoded = JSON.stringify(capture);
    expect(encoded).not.toContain("usd");
    expect(encoded).not.toContain("currency");
    expect(encoded).not.toContain("should-not-send");
    expect(encoded).not.toContain("Should Not Send");
    expect(encoded).not.toContain("card");
  });

  it("uses the same Stripe event id as the dedupe key on a retry", () => {
    const first = bookingConfirmedFromEvent(fixtureEvent);
    const retry = bookingConfirmedFromEvent(fixtureEvent);
    expect(first?.eventId).toBe(EVENT_ID);
    expect(retry?.eventId).toBe(first?.eventId);
    const config = {
      key: "phc_public_test",
      host: "https://us.i.posthog.com",
      mask_all_inputs: true,
      disable_session_recording: true,
    } as const;
    const a = bookingConfirmedCapture(config, first as BookingConfirmed);
    const b = bookingConfirmedCapture(config, retry as BookingConfirmed);
    expect(a.uuid).toBe(b.uuid);
    expect(a.uuid).toBe(stripeEventUuid(EVENT_ID));
    expect(a.properties.$insert_id).toBe(a.uuid);
    expect(stripeEventUuid("evt_other")).not.toBe(a.uuid);
  });

  it("ignores a different payment link and an unpaid session", () => {
    const otherLink = structuredClone(fixtureEvent);
    otherLink.data.object.payment_link = "plink_other";
    expect(bookingConfirmedFromEvent(otherLink)).toBeNull();
    const unpaid = structuredClone(fixtureEvent);
    unpaid.data.object.payment_status = "unpaid";
    expect(bookingConfirmedFromEvent(unpaid)).toBeNull();
  });
});

describe("POST /api/stripe/webhook", () => {
  it("returns 200 and does not call PostHog when the key is missing", async () => {
    const calls: string[] = [];
    const fetchImpl = async (input: RequestInfo | URL) => {
      calls.push(String(input));
      return new Response(null, { status: 200 });
    };
    const missingKey = await handleStripeWebhook(signedRequest(fixtureEvent), {
      secret: FIXTURE_SECRET,
      posthogHost: posthogEnv.posthogHost,
      fetchImpl,
    });
    expect(missingKey.status).toBe(200);
    expect(calls).toEqual([]);
  });

  it("returns 503 and does not call PostHog when the webhook secret is unset or empty", async () => {
    const calls: string[] = [];
    const fetchImpl = async (input: RequestInfo | URL) => {
      calls.push(String(input));
      return new Response(null, { status: 200 });
    };
    const unset = await handleStripeWebhook(signedRequest(fixtureEvent), {
      ...posthogEnv,
      fetchImpl,
    });
    const empty = await handleStripeWebhook(signedRequest(fixtureEvent), {
      ...posthogEnv,
      secret: "",
      fetchImpl,
    });
    expect(unset.status).toBe(503);
    expect(empty.status).toBe(503);
    expect(calls).toEqual([]);
  });

  it("sends booking_confirmed once, keyed by the Stripe event id", async () => {
    const bodies: string[] = [];
    const fetchImpl = async (input: RequestInfo | URL, init?: RequestInit) => {
      bodies.push(String(init?.body));
      expect(String(input)).toBe("https://us.i.posthog.com/capture/");
      return new Response("{}", { status: 200 });
    };
    const deps = { ...posthogEnv, secret: FIXTURE_SECRET, fetchImpl };
    const first = await handleStripeWebhook(signedRequest(fixtureEvent), deps);
    const retry = await handleStripeWebhook(signedRequest(fixtureEvent), deps);
    expect(first.status).toBe(200);
    expect(retry.status).toBe(200);
    expect(bodies).toHaveLength(2);
    const sent = JSON.parse(bodies[0]) as { uuid: string; properties: { $insert_id: string } };
    const again = JSON.parse(bodies[1]) as { uuid: string; properties: { $insert_id: string } };
    expect(sent.uuid).toBe(stripeEventUuid(EVENT_ID));
    expect(again.uuid).toBe(sent.uuid);
    expect(sent.properties.$insert_id).toBe(sent.uuid);
    expect(again.properties.$insert_id).toBe(sent.uuid);
    expect(bodies[0]).not.toContain("should-not-send");
    expect(bodies[0]).not.toContain("currency");
  });

  it("rejects a bad signature and does not capture", async () => {
    const calls: string[] = [];
    const fetchImpl = async () => {
      calls.push("called");
      return new Response(null, { status: 200 });
    };
    const req = signedRequest(fixtureEvent, "whsec_wrong");
    const res = await handleStripeWebhook(req, { ...posthogEnv, secret: FIXTURE_SECRET, fetchImpl });
    expect(res.status).toBe(400);
    expect(calls).toEqual([]);
  });
});
