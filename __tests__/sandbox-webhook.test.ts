import Stripe from "stripe";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/stripe/webhook/route";

const now = 1_764_576_000;
const sandbox = { secret: "whsec_sandbox_fixture", livemode: false };
const live = { secret: "whsec_live_fixture", livemode: true };

function deliver(mode: typeof sandbox, secret: string, type = "checkout.session.completed") {
  const payload = JSON.stringify({
    id: "evt_fixture",
    type,
    created: now,
    livemode: mode.livemode,
    data: {
      object: {
        id: "cs_fixture",
        object: "checkout.session",
        livemode: mode.livemode,
        // The tutorial's own Payment Link, so this is a real sale, not a skipped one.
        payment_link: "plink_1UhkBmE3mTl1yIUc3vY9hsbF",
        payment_status: "paid",
        amount_total: 24900,
        customer_details: { email: "learner@example.invalid", name: "Example Learner" },
      },
    },
  });
  const signature = Stripe.webhooks.generateTestHeaderString({ payload, secret, timestamp: now });
  return POST(new Request("http://localhost/api/stripe/webhook", {
    method: "POST",
    headers: { "stripe-signature": signature },
    body: payload,
  }));
}

const outbound = vi.fn<typeof fetch>(async () => new Response(null, { status: 200 }));

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(now * 1000);
  outbound.mockClear();
  vi.stubGlobal("fetch", outbound);
  vi.stubEnv("NEXT_PUBLIC_SESSION_PAYMENT_LINK", "https://buy.stripe.com/test_fixture");
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", live.secret);
  vi.stubEnv("STRIPE_SANDBOX_WEBHOOK_SECRET", sandbox.secret);
  // Analytics is configured, so a payment event would have somewhere to go.
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_KEY", "phc_live_fixture");
  vi.stubEnv("NEXT_PUBLIC_POSTHOG_HOST", "https://live.example.invalid");
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

it.each([undefined, "   "])("returns 503 without using the live secret when the sandbox secret is %j", async (value) => {
  vi.stubEnv("STRIPE_SANDBOX_WEBHOOK_SECRET", value);
  for (const mode of [sandbox, live]) {
    expect((await deliver(mode, mode.secret)).status).toBe(503);
  }
  expect(outbound).not.toHaveBeenCalled();
});

describe.each([
  { label: "sandbox", active: sandbox, other: live },
  { label: "production", active: live, other: sandbox },
])("$label webhook", ({ active, other }) => {
  beforeEach(() => {
    if (active.livemode) vi.stubEnv("NEXT_PUBLIC_SESSION_PAYMENT_LINK", undefined);
  });

  it("rejects the other endpoint's signing secret", async () => {
    expect((await deliver(active, other.secret)).status).toBe(400);
    expect(outbound).not.toHaveBeenCalled();
  });

  it.each(["checkout.session.completed", "checkout.session.async_payment_succeeded"])(
    "acknowledges a paid %s event and sends it nowhere, even with analytics configured",
    async (type) => {
      expect((await deliver(active, active.secret, type)).status).toBe(200);
      expect(outbound).not.toHaveBeenCalled();
    },
  );
});
