import Stripe from "stripe";
import { POST } from "@/app/api/stripe/webhook/route";
import { afterEach, describe, expect, it, vi } from "vitest";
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
  livemode: true,
  type: "checkout.session.completed",
  created: NOW_SEC,
  data: {
    object: {
      id: SESSION_ID,
      object: "checkout.session",
      livemode: true,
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

function signedRequest(event: unknown): Request {
  const payload = JSON.stringify(event);
  return webhookRequest(payload, signatureHeader(payload));
}

const posthogEnv = {
  posthogKey: "phc_public_test",
  posthogHost: "https://us.i.posthog.com",
  nowMs: NOW_SEC * 1000,
};

describe("Stripe webhook signature", () => {
  it("accepts a v1 signature for the raw body and rejects a wrong secret", () => {
    const header = signatureHeader(fixturePayload);
    expect(verifyStripeSignature(fixturePayload, header, FIXTURE_SECRET, posthogEnv.nowMs)).toBe(true);
    expect(verifyStripeSignature(fixturePayload, header, "whsec_other", posthogEnv.nowMs)).toBe(false);
    expect(verifyStripeSignature(fixturePayload, header, FIXTURE_SECRET, (NOW_SEC + 301) * 1000)).toBe(false);
  });

  it("agrees with Stripe constructEvent on the original and tampered payloads", () => {
    const header = signatureHeader(fixturePayload);
    const verifyWithStripe = (payload: string) =>
      Stripe.webhooks.constructEvent(payload, header, FIXTURE_SECRET, undefined, undefined, posthogEnv.nowMs);

    expect(verifyWithStripe(fixturePayload)).toMatchObject({ id: EVENT_ID });
    expect(verifyStripeSignature(fixturePayload, header, FIXTURE_SECRET, posthogEnv.nowMs)).toBe(true);
    expect(() => verifyWithStripe(tamperedPayload)).toThrow(Stripe.errors.StripeSignatureVerificationError);
    expect(verifyStripeSignature(tamperedPayload, header, FIXTURE_SECRET, posthogEnv.nowMs)).toBe(false);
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
  it("returns 200 for a valid signature and does not call PostHog when the key is missing", async () => {
    const fetchImpl = vi.fn(async () => new Response(null, { status: 200 }));
    const missingKey = await handleStripeWebhook(signedRequest(fixtureEvent), {
      secret: FIXTURE_SECRET,
      posthogHost: posthogEnv.posthogHost,
      nowMs: posthogEnv.nowMs,
      fetchImpl,
    });
    expect(missingKey.status).toBe(200);
    expect(fetchImpl).not.toHaveBeenCalled();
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

  it("returns 200 and captures once for a valid signed checkout event", async () => {
    const fetchImpl = vi.fn(async () => new Response(null, { status: 200 }));
    const res = await handleStripeWebhook(signedRequest(fixtureEvent), {
      ...posthogEnv,
      secret: FIXTURE_SECRET,
      fetchImpl,
    });

    expect(res.status).toBe(200);
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it("asks Stripe to retry a failed analytics delivery and preserves the paid event", async () => {
    const fetchImpl = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));
    const deps = { ...posthogEnv, secret: FIXTURE_SECRET, fetchImpl };
    const failed = await handleStripeWebhook(signedRequest(fixtureEvent), deps);
    expect(failed.status).toBe(500);
    const retry = await handleStripeWebhook(signedRequest(fixtureEvent), deps);
    expect(retry.status).toBe(200);
    expect(fetchImpl).toHaveBeenCalledTimes(2);
    const [first, second] = fetchImpl.mock.calls.map(([, init]) => JSON.parse(String(init?.body)));
    expect(second).toEqual(first);
    expect(second).toMatchObject({
      event: BOOKING_CONFIRMED_EVENT,
      uuid: stripeEventUuid(EVENT_ID),
      properties: { amount: 24900, session_id: SESSION_ID },
    });
  });

  it("sends the same PostHog UUID and insert ID on a retry", async () => {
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

  const wrongSignature = signatureHeader(fixturePayload, "whsec_wrong");

  it.each([
    {
      scenario: "a tampered body",
      payload: tamperedPayload,
      header: signatureHeader(fixturePayload),
      posthogKey: posthogEnv.posthogKey,
    },
    {
      scenario: "a missing signature header",
      payload: fixturePayload,
      header: undefined,
      posthogKey: posthogEnv.posthogKey,
    },
    {
      scenario: "a signature made with the wrong secret",
      payload: fixturePayload,
      header: wrongSignature,
      posthogKey: posthogEnv.posthogKey,
    },
    {
      scenario: "a bad signature without a PostHog key",
      payload: fixturePayload,
      header: wrongSignature,
      posthogKey: undefined,
    },
  ])("returns 400 without capture for $scenario", async ({ payload, header, posthogKey }) => {
    const fetchImpl = vi.fn(async () => new Response(null, { status: 200 }));
    const res = await handleStripeWebhook(webhookRequest(payload, header), {
      ...posthogEnv,
      posthogKey,
      secret: FIXTURE_SECRET,
      fetchImpl,
    });

    expect(res.status).toBe(400);
    expect(await res.json()).toEqual({ error: "invalid signature" });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("returns 200 and skips capture for a valid signed non-checkout event", async () => {
    const event = { ...fixtureEvent, type: "charge.succeeded", data: { object: { object: "charge" } } };
    const fetchImpl = vi.fn(async () => new Response(null, { status: 200 }));
    const res = await handleStripeWebhook(signedRequest(event), {
      ...posthogEnv,
      secret: FIXTURE_SECRET,
      fetchImpl,
    });

    expect(res.status).toBe(200);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it.each(["checkout.session.expired", "checkout.session.async_payment_failed"])(
    "returns 200 and skips capture for a paid-looking session in a %s event",
    async (type) => {
      const fetchImpl = vi.fn(async () => new Response(null, { status: 200 }));
      const res = await handleStripeWebhook(signedRequest({ ...fixtureEvent, type }), {
        ...posthogEnv,
        secret: FIXTURE_SECRET,
        fetchImpl,
      });

      expect(res.status).toBe(200);
      expect(fetchImpl).not.toHaveBeenCalled();
    },
  );
});

describe("sandbox payment isolation", () => {
  const sandbox = structuredClone(fixtureEvent);
  sandbox.livemode = false;
  sandbox.data.object.livemode = false;
  sandbox.data.object.payment_link = "plink_Sandbox1";

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.useRealTimers();
  });

  it("requires matching event, session, environment and link", () => {
    const link = sandbox.data.object.payment_link;
    expect(bookingConfirmedFromEvent(sandbox, link)?.amount).toBe(24900);
    expect(bookingConfirmedFromEvent(sandbox)).toBeNull();
    expect(bookingConfirmedFromEvent(sandbox, "plink_other")).toBeNull();
    expect(bookingConfirmedFromEvent({ ...sandbox, livemode: true }, link)).toBeNull();
    const mixed = structuredClone(sandbox);
    mixed.data.object.livemode = true;
    expect(bookingConfirmedFromEvent(mixed, link)).toBeNull();
    expect(bookingConfirmedFromEvent(fixtureEvent, SESSION_PAYMENT_LINK_ID)).toBeNull();
  });

  it("fails closed until a separate sandbox destination is configured and retries there", async () => {
    vi.useFakeTimers();
    vi.setSystemTime(NOW_SEC * 1000);
    const send = vi.fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 503 }))
      .mockResolvedValueOnce(new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", send);
    vi.stubEnv("NEXT_PUBLIC_SESSION_PAYMENT_LINK", "https://buy.stripe.com/test_example");
    vi.stubEnv("STRIPE_SANDBOX_WEBHOOK_SECRET", FIXTURE_SECRET);
    vi.stubEnv("STRIPE_SANDBOX_PAYMENT_LINK_ID", sandbox.data.object.payment_link);
    vi.stubEnv("POSTHOG_SANDBOX_HOST", "https://sandbox.example.com");
    vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "phc_live");
    vi.stubEnv("POSTHOG_SANDBOX_KEY", "phc_live");
    expect((await POST(signedRequest(sandbox))).status).toBe(503);
    vi.stubEnv("POSTHOG_SANDBOX_KEY", "phc_sandbox");
    expect((await POST(signedRequest(fixtureEvent))).status).toBe(200);
    expect(send).not.toHaveBeenCalled();
    expect((await POST(signedRequest(sandbox))).status).toBe(500);
    expect((await POST(signedRequest(sandbox))).status).toBe(200);
    expect(send.mock.calls[0]).toEqual(send.mock.calls[1]);
    const [url, init] = send.mock.calls[0];
    expect(url).toBe("https://sandbox.example.com/capture/");
    expect(JSON.parse(String(init?.body))).toMatchObject({
      api_key: "phc_sandbox", event: BOOKING_CONFIRMED_EVENT, properties: { amount: 24900 },
    });
  });
});

describe("delayed payment methods", () => {
  async function deliver(event: unknown, send: typeof fetch) {
    return handleStripeWebhook(signedRequest(event), {
      ...posthogEnv, secret: FIXTURE_SECRET, fetchImpl: send,
    });
  }

  it("counts one sale when checkout completes unpaid and the payment succeeds later", async () => {
    const send = vi.fn<typeof fetch>(async () => new Response(null, { status: 200 }));
    const completed = structuredClone(fixtureEvent);
    completed.data.object.payment_status = "unpaid";
    expect((await deliver(completed, send)).status).toBe(200);
    expect(send).not.toHaveBeenCalled();

    const succeeded = structuredClone(fixtureEvent);
    succeeded.id = "evt_test_booking_later";
    succeeded.type = "checkout.session.async_payment_succeeded";
    expect((await deliver(succeeded, send)).status).toBe(200);
    expect(send).toHaveBeenCalledTimes(1);
    expect(JSON.parse(String(send.mock.calls[0][1]?.body))).toMatchObject({
      event: BOOKING_CONFIRMED_EVENT,
      distinct_id: SESSION_ID,
      uuid: stripeEventUuid("evt_test_booking_later"),
      properties: { amount: 24900 },
    });
  });

  it("still requires the tutorial link and a paid status on the later event", async () => {
    const send = vi.fn<typeof fetch>(async () => new Response(null, { status: 200 }));
    const later = { ...structuredClone(fixtureEvent), type: "checkout.session.async_payment_succeeded" };
    const unpaid = structuredClone(later);
    unpaid.data.object.payment_status = "unpaid";
    const otherLink = structuredClone(later);
    otherLink.data.object.payment_link = "plink_other";
    for (const event of [unpaid, otherLink, { ...later, livemode: false }]) {
      expect((await deliver(event, send)).status).toBe(200);
    }
    expect(send).not.toHaveBeenCalled();
  });
});
