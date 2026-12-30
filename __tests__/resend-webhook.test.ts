import { createHmac } from "node:crypto";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/resend/webhook/route";

const { send } = vi.hoisted(() => ({
  send: vi.fn().mockResolvedValue({ error: null }),
}));
vi.mock("resend", () => ({
  Resend: class {
    emails = { send };
  },
}));

// whsec_<base64>, as Resend issues it; the key is the decoded suffix.
const secret = `whsec_${Buffer.from("resend webhook fixture key 0123456789", "utf8").toString("base64")}`;
const now = 1_764_576_000;
const inbox = "owner@example.invalid";

/** Svix wire format: v1,<base64 HMAC> over id.timestamp.body, keyed by the decoded secret. */
function sign(payload: string, key = secret, id = "msg_1", timestamp = now): string {
  const mac = createHmac("sha256", Buffer.from(key.replace(/^whsec_/, ""), "base64"))
    .update(`${id}.${timestamp}.${payload}`)
    .digest("base64");
  return `v1,${mac}`;
}

function event(type: string, data: Record<string, unknown> = {}): string {
  return JSON.stringify({
    type,
    created_at: "2026-12-30T12:00:00.000Z",
    data: {
      email_id: "email_fixture",
      from: "bookings@example.invalid",
      to: [inbox],
      subject: "New Learn with Dobeu session request from Example Learner",
      ...data,
    },
  });
}

function deliver(payload: string, signature?: string, timestamp = now) {
  return POST(new Request("http://localhost/api/resend/webhook", {
    method: "POST",
    headers: {
      "svix-id": "msg_1",
      "svix-timestamp": String(timestamp),
      "svix-signature": signature ?? sign(payload, secret, "msg_1", timestamp),
    },
    body: payload,
  }));
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(now * 1000);
  send.mockClear().mockResolvedValue({ error: null });
  vi.stubEnv("RESEND_WEBHOOK_SECRET", secret);
  vi.stubEnv("RESEND_API_KEY", "re_fixture");
  vi.stubEnv("BOOKING_FROM_EMAIL", "from@example.invalid");
  vi.stubEnv("BOOKING_TO_EMAIL", inbox);
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.useRealTimers();
});

it("returns 503 and alerts nothing without the signing secret", async () => {
  vi.stubEnv("RESEND_WEBHOOK_SECRET", undefined);
  const payload = event("email.bounced");
  expect((await deliver(payload)).status).toBe(503);
  expect(send).not.toHaveBeenCalled();
});

it.each([
  ["a wrong signature", (payload: string) => deliver(payload, sign(payload, "whsec_wrongkeywrongkeywrongkey00"))],
  ["a Stripe-style v1= header", (payload: string) => deliver(payload, `v1=${sign(payload).slice(3)}`)],
  ["a stale timestamp", (payload: string) => deliver(payload, undefined, now - 301)],
  ["a missing header", async (payload: string) => POST(new Request("http://localhost/api/resend/webhook", { method: "POST", body: payload }))],
])("rejects %s with 400 and no alert", async (_label, call) => {
  expect((await call(event("email.bounced"))).status).toBe(400);
  expect(send).not.toHaveBeenCalled();
});

it("accepts any one valid v1, entry among several", async () => {
  const payload = event("email.delivered");
  const signature = `v1,notavalidsignature ${sign(payload)}`;
  expect((await deliver(payload, signature)).status).toBe(200);
  expect(send).not.toHaveBeenCalled();
});

it.each(["email.sent", "email.delivered", "email.opened", "email.clicked"])(
  "acks a %s event without alerting",
  async (type) => {
    expect((await deliver(event(type))).status).toBe(200);
    expect(send).not.toHaveBeenCalled();
  },
);

describe.each(["email.bounced", "email.delivery_delayed", "email.failed", "email.complained"])(
  "%s",
  (type) => {
    it("alerts the owner inbox with the reference and never a visitor address", async () => {
      // Resend reports webhook tags as a key-value object.
      const payload = event(type, {
        to: [inbox],
        tags: { reference: "LWD-1A2B3C4D" },
      });
      expect((await deliver(payload)).status).toBe(200);
      expect(send).toHaveBeenCalledExactlyOnceWith(
        expect.objectContaining({
          to: inbox,
          subject: expect.stringContaining("Delivery alert"),
          html: expect.stringContaining("LWD-1A2B3C4D"),
          tags: [{ name: "kind", value: "delivery-alert" }],
        }),
        { idempotencyKey: "alert/email_fixture" },
      );
      const [{ html }] = send.mock.calls[0];
      expect(html).toContain(type);
      expect(html).toContain(inbox);
      expect(html).not.toContain("learner@example.invalid");
    });

    it("still acks 200 when the alert mail is refused", async () => {
      send.mockResolvedValueOnce({ error: { name: "validation_error", message: "rejected" } });
      expect((await deliver(event(type))).status).toBe(200);
      expect(send).toHaveBeenCalledTimes(1);
    });
  },
);

it.each([
  ["key-value object", { kind: "delivery-alert" }],
  ["name/value pairs", [{ name: "kind", value: "delivery-alert" }]],
])("never alerts for the bounce of its own alert mail (%s)", async (_shape, tags) => {
  const payload = event("email.bounced", { tags });
  expect((await deliver(payload)).status).toBe(200);
  expect(send).not.toHaveBeenCalled();
});

it("reads the reference from name/value pair tags as well", async () => {
  const payload = event("email.bounced", { tags: [{ name: "reference", value: "LWD-9Z8Y7X6W" }] });
  expect((await deliver(payload)).status).toBe(200);
  expect(send).toHaveBeenCalledExactlyOnceWith(
    expect.objectContaining({ html: expect.stringContaining("LWD-9Z8Y7X6W") }),
    expect.anything(),
  );
});

it("acks a signed but unreadable payload without alerting", async () => {
  const payload = "not json";
  expect((await deliver(payload)).status).toBe(200);
  expect(send).not.toHaveBeenCalled();
});

it("alerts from the server log alone when mail is not configured", async () => {
  vi.stubEnv("RESEND_API_KEY", undefined);
  const payload = event("email.bounced", { tags: { reference: "LWD-1A2B3C4D" } });
  expect((await deliver(payload)).status).toBe(200);
  expect(send).not.toHaveBeenCalled();
});

// The signed-payload fixture from Svix's manual-verification docs — the wire
// format Resend uses.
describe("documented Svix fixture", () => {
  const fixtureSecret = "whsec_MfKQ9r8GKYqrTwjUPD8ILPZIo2LaLaSw";
  const fixture = {
    id: "msg_p5jXN8AQM9LWM0D4loKWxJek",
    timestamp: "1614265330",
    signature: "v1,g0hM9SsE+OTPJTGt/tmIKtSyZlE3uFJELVlNIOLJ1OE=",
    payload: '{"test": 2432232314}',
  };

  function deliverFixture(payload = fixture.payload) {
    vi.setSystemTime(Number(fixture.timestamp) * 1000);
    vi.stubEnv("RESEND_WEBHOOK_SECRET", fixtureSecret);
    return POST(new Request("http://localhost/api/resend/webhook", {
      method: "POST",
      headers: {
        "svix-id": fixture.id,
        "svix-timestamp": fixture.timestamp,
        "svix-signature": fixture.signature,
      },
      body: payload,
    }));
  }

  it("accepts the provider's documented signed payload", async () => {
    expect((await deliverFixture()).status).toBe(200);
    expect(send).not.toHaveBeenCalled();
  });

  it("rejects the same headers over a different body", async () => {
    expect((await deliverFixture('{"test": 1}')).status).toBe(400);
    expect(send).not.toHaveBeenCalled();
  });
});
