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

const secret = "whsec_resend_fixture";
const now = 1_764_576_000;
const inbox = "owner@example.invalid";

/** Svix-style signature, the way Resend signs its webhook events. */
function sign(payload: string, key = secret, id = "msg_1", timestamp = now): string {
  const mac = createHmac("sha256", key.replace(/^whsec_/, ""))
    .update(`${id}.${timestamp}.${payload}`)
    .digest("base64");
  return `v1=${mac}`;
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
  ["a wrong signature", (payload: string) => deliver(payload, sign(payload, "whsec_wrong"))],
  ["a stale timestamp", (payload: string) => deliver(payload, undefined, now - 301)],
  ["a missing header", async (payload: string) => POST(new Request("http://localhost/api/resend/webhook", { method: "POST", body: payload }))],
])("rejects %s with 400 and no alert", async (_label, call) => {
  expect((await call(event("email.bounced"))).status).toBe(400);
  expect(send).not.toHaveBeenCalled();
});

it("accepts any one valid v1 signature among several", async () => {
  const payload = event("email.delivered");
  const signature = `v1=invalid, ${sign(payload)}`;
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
      const payload = event(type, {
        to: [inbox],
        tags: [{ name: "reference", value: "LWD-1A2B3C4D" }],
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

it("never alerts for the bounce of its own alert mail", async () => {
  const payload = event("email.bounced", { tags: [{ name: "kind", value: "delivery-alert" }] });
  expect((await deliver(payload)).status).toBe(200);
  expect(send).not.toHaveBeenCalled();
});

it("acks a signed but unreadable payload without alerting", async () => {
  const payload = "not json";
  expect((await deliver(payload)).status).toBe(200);
  expect(send).not.toHaveBeenCalled();
});

it("alerts from the server log alone when mail is not configured", async () => {
  vi.stubEnv("RESEND_API_KEY", undefined);
  const payload = event("email.bounced", { tags: [{ name: "reference", value: "LWD-1A2B3C4D" }] });
  expect((await deliver(payload)).status).toBe(200);
  expect(send).not.toHaveBeenCalled();
});
