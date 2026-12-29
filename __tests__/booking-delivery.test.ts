import Stripe from "stripe";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST as book } from "@/app/api/booking/route";
import { POST as webhook } from "@/app/api/stripe/webhook/route";
import { checkRateLimit } from "@/lib/ratelimit";
import { SESSION_PAYMENT_LINK_ID } from "@/lib/stripe-webhook";

const { send } = vi.hoisted(() => ({
  send: vi.fn().mockResolvedValue({ error: null }),
}));
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));
vi.mock("@/lib/ratelimit", () => ({
  checkRateLimit: vi.fn().mockResolvedValue({ ok: true }),
  clientIp: () => "127.0.0.1",
}));

const capture = vi.fn<typeof fetch>(async () => new Response(null, { status: 200 }));
const learner = { name: "Example Learner", email: "learner@example.invalid", goal: "Weekly reports" };
const inbox = "owner@example.invalid";
const testInbox = "tester@example.invalid";

function submitBooking() {
  return book(new Request("http://localhost/api/booking", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(learner),
  }));
}

beforeEach(() => {
  send.mockClear();
  capture.mockClear();
  vi.stubGlobal("fetch", capture);
  vi.stubEnv("RESEND_API_KEY", "re_fixture");
  vi.stubEnv("BOOKING_FROM_EMAIL", "from@example.invalid");
  vi.stubEnv("BOOKING_TO_EMAIL", inbox);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it.each(["RESEND_API_KEY", "BOOKING_FROM_EMAIL", "BOOKING_TO_EMAIL"])(
  "sends nothing without %s",
  async (setting) => {
    vi.stubEnv(setting, undefined);
    expect((await submitBooking()).status).toBe(503);
    expect(send).not.toHaveBeenCalled();
    expect(capture).not.toHaveBeenCalled();
  },
);

it("returns a retry delay without sending anything when rate limited", async () => {
  vi.mocked(checkRateLimit).mockResolvedValueOnce({ ok: false, retryAfterSec: 42 });
  const response = await submitBooking();
  expect(response.status).toBe(429);
  expect(response.headers.get("Retry-After")).toBe("42");
  expect(send).not.toHaveBeenCalled();
  expect(capture).not.toHaveBeenCalled();
});

// Both modes use locally signed payloads and mocked destinations.
describe.each([
  { mode: "sandbox", live: false, link: "plink_DeliveryFixture" },
  { mode: "production", live: true, link: SESSION_PAYMENT_LINK_ID },
])("$mode booking delivery", ({ mode, live, link }) => {
  const secret = `whsec_fixture_${mode}`;
  const key = `phc_fixture_${mode}`;
  const host = `https://${mode}.example.invalid`;
  const created = 1_764_576_000;
  const payload = JSON.stringify({
    id: "evt_delivery",
    type: "checkout.session.completed",
    created,
    livemode: live,
    data: {
      object: {
        id: "cs_delivery",
        object: "checkout.session",
        livemode: live,
        payment_link: link,
        payment_status: "paid",
        amount_total: 24900,
      },
    },
  });

  function deliver(signingSecret = secret) {
    const signature = Stripe.webhooks.generateTestHeaderString({
      payload, secret: signingSecret, timestamp: Math.floor(Date.now() / 1000),
    });
    return webhook(new Request("http://localhost/api/stripe/webhook", {
      method: "POST",
      headers: { "stripe-signature": signature },
      body: payload,
    }));
  }

  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(created * 1000);
    vi.stubEnv("NEXT_PUBLIC_SESSION_PAYMENT_LINK", live ? "" : "https://buy.stripe.com/test_fixture");
    vi.stubEnv("BOOKING_SANDBOX_TO_EMAIL", live ? "" : testInbox);
    vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", live ? key : "");
    vi.stubEnv("NEXT_PUBLIC_POSTHOG_HOST", live ? host : "");
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", live ? secret : "");
    vi.stubEnv("STRIPE_SANDBOX_PAYMENT_LINK_ID", live ? "" : link);
    vi.stubEnv("STRIPE_SANDBOX_WEBHOOK_SECRET", live ? "" : secret);
    vi.stubEnv("POSTHOG_SANDBOX_KEY", live ? "" : key);
    vi.stubEnv("POSTHOG_SANDBOX_HOST", live ? "" : host);
  });

  it("sends one notice before payment and preserves the paid event across a retry", async () => {
    expect((await submitBooking()).status).toBe(200);
    expect(send).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ to: live ? inbox : testInbox, replyTo: learner.email }),
    );
    expect(capture).not.toHaveBeenCalled();

    capture.mockResolvedValueOnce(new Response(null, { status: 503 }));
    expect((await deliver()).status).toBe(500);
    expect(capture).toHaveBeenCalledTimes(1);
    // The new delivery signature must not change the event's deduplication key.
    vi.advanceTimersByTime(60_000);
    expect((await deliver()).status).toBe(200);
    expect(capture).toHaveBeenCalledTimes(2);
    expect(send).toHaveBeenCalledTimes(1);

    const [first, retry] = capture.mock.calls;
    expect(retry).toEqual(first);
    expect(first[0]).toBe(`${host}/capture/`);
    const body = JSON.parse(String(first[1]?.body));
    expect(body).toMatchObject({
      api_key: key,
      event: "booking_confirmed",
      uuid: expect.any(String),
      properties: { session_id: "cs_delivery", amount: 24900, $insert_id: body.uuid },
    });
  });

  it("rejects an invalid signature without an email or paid event", async () => {
    expect((await deliver("whsec_wrong_fixture")).status).toBe(400);
    expect(capture).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });
});
