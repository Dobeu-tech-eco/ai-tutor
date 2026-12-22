import Stripe from "stripe";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/stripe/webhook/route";
import { SESSION_PAYMENT_LINK_ID } from "@/lib/stripe-webhook";

const now = 1_764_576_000;
const sandbox = {
  secret: "whsec_sandbox_fixture",
  link: "plink_SandboxFixture",
  key: "phc_sandbox_fixture",
  host: "https://sandbox.example.invalid",
  livemode: false,
};
const live = {
  secret: "whsec_live_fixture",
  link: SESSION_PAYMENT_LINK_ID,
  key: "phc_live_fixture",
  host: "https://live.example.invalid",
  livemode: true,
};

function checkout(mode: typeof sandbox) {
  return {
    id: "evt_fixture",
    type: "checkout.session.completed",
    created: now,
    livemode: mode.livemode,
    data: {
      object: {
        id: "cs_fixture",
        object: "checkout.session",
        livemode: mode.livemode,
        payment_link: mode.link,
        payment_status: "paid",
        amount_total: 24900,
        customer_details: { email: "learner@example.invalid", name: "Example Learner" },
        metadata: { goal: "Example goal" },
      },
    },
  };
}

function deliver(event: ReturnType<typeof checkout>, secret: string) {
  const payload = JSON.stringify(event);
  const signature = Stripe.webhooks.generateTestHeaderString({ payload, secret, timestamp: now });
  return POST(new Request("http://localhost/api/stripe/webhook", {
    method: "POST",
    headers: { "stripe-signature": signature },
    body: payload,
  }));
}

const capture = vi.fn<typeof fetch>(async () => new Response(null, { status: 200 }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(now * 1000);
  capture.mockClear();
  vi.stubGlobal("fetch", capture);
  // Populate both projects so an accidental fallback has a working destination.
  vi.stubEnv("NEXT_PUBLIC_SESSION_PAYMENT_LINK", "https://buy.stripe.com/test_fixture");
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", live.secret);
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", live.key);
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_HOST", live.host);
  vi.stubEnv("STRIPE_SANDBOX_WEBHOOK_SECRET", sandbox.secret);
  vi.stubEnv("STRIPE_SANDBOX_PAYMENT_LINK_ID", sandbox.link);
  vi.stubEnv("POSTHOG_SANDBOX_KEY", sandbox.key);
  vi.stubEnv("POSTHOG_SANDBOX_HOST", sandbox.host);
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

describe("sandbox configuration", () => {
  it.each([
    ["STRIPE_SANDBOX_WEBHOOK_SECRET", undefined],
    ["STRIPE_SANDBOX_WEBHOOK_SECRET", "   "],
    ["STRIPE_SANDBOX_PAYMENT_LINK_ID", ""],
    ["STRIPE_SANDBOX_PAYMENT_LINK_ID", "not_a_link"],
    ["STRIPE_SANDBOX_PAYMENT_LINK_ID", "plink_bad-id"],
    ["STRIPE_SANDBOX_PAYMENT_LINK_ID", live.link],
    ["POSTHOG_SANDBOX_KEY", ""],
    ["POSTHOG_SANDBOX_KEY", "invalid"],
    ["POSTHOG_SANDBOX_KEY", live.key],
    ["POSTHOG_SANDBOX_HOST", "   "],
  ] as const)("returns 503 without fallback for %s = %s", async (name, value) => {
    vi.stubEnv(name, value);
    for (const mode of [sandbox, live]) {
      expect((await deliver(checkout(mode), mode.secret)).status).toBe(503);
    }
    expect(capture).not.toHaveBeenCalled();
  });
});

describe.each([
  { label: "sandbox", active: sandbox, other: live },
  { label: "production", active: live, other: sandbox },
])("$label webhook", ({ active, other }) => {
  beforeEach(() => {
    if (active.livemode) vi.stubEnv("NEXT_PUBLIC_SESSION_PAYMENT_LINK", undefined);
  });

  it("rejects the other endpoint's signing secret", async () => {
    expect((await deliver(checkout(active), other.secret)).status).toBe(400);
    expect(capture).not.toHaveBeenCalled();
  });

  it("acknowledges unrelated events without sending analytics", async () => {
    const wrongLink = checkout(active);
    wrongLink.data.object.payment_link = other.link;
    const wrongSession = checkout(active);
    wrongSession.data.object.livemode = other.livemode;
    const wrongEvent = { ...checkout(active), livemode: other.livemode };
    for (const event of [checkout(other), wrongLink, wrongSession, wrongEvent]) {
      expect((await deliver(event, active.secret)).status).toBe(200);
    }
    expect(capture).not.toHaveBeenCalled();
  });

  it("sends only payment fields to the selected project", async () => {
    expect((await deliver(checkout(active), active.secret)).status).toBe(200);
    expect(capture).toHaveBeenCalledTimes(1);
    const [url, init] = capture.mock.calls[0];
    expect(url).toBe(`${active.host}/capture/`);
    const body = JSON.parse(String(init?.body));
    const timestamp = new Date(now * 1000).toISOString();
    expect(body).toEqual({
      api_key: active.key,
      event: "booking_confirmed",
      distinct_id: "cs_fixture",
      timestamp,
      uuid: expect.any(String),
      properties: { session_id: "cs_fixture", amount: 24900, timestamp, $insert_id: body.uuid },
    });
  });
});
