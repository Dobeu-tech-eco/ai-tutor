import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import { POST } from "@/app/api/booking/route";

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

function req(body: unknown): Request {
  return new Request("http://test/api/booking", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

describe("POST /api/booking", () => {
  beforeEach(() => {
    // Stub env vars as empty to simulate unset state for the 503 test
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("BOOKING_FROM_EMAIL", "");
    vi.stubEnv("BOOKING_TO_EMAIL", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    send.mockClear();
  });

  it("returns stealth 200 for a filled honeypot without sending email", async () => {
    const res = await POST(
      req({ name: "Bot", email: "bot@x.com", goal: "spam", company: "spam co" }),
    );
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(send).not.toHaveBeenCalled();
  });

  it("returns 503 when Resend is unconfigured", async () => {
    const res = await POST(req({ name: "A", email: "a@b.com", goal: "focus" }));
    expect(res.status).toBe(503);
  });

  it("returns 400 for invalid JSON", async () => {
    const res = await POST(
      new Request("http://test/api/booking", { method: "POST", body: "{nope" }),
    );
    expect(res.status).toBe(400);
  });

  it("sends exactly one booking notice to the configured recipient for a valid request", async () => {
    const from = "coaching@example.com";
    const to = "bookings@example.com";
    vi.stubEnv("RESEND_API_KEY", "re_test_booking");
    vi.stubEnv("BOOKING_FROM_EMAIL", from);
    vi.stubEnv("BOOKING_TO_EMAIL", to);

    const name = "Taylor Morgan";
    const email = "taylor@example.com";
    const goal = "Automate weekly reporting";
    const res = await POST(req({ name, email, goal }));

    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ ok: true });
    expect(send).toHaveBeenCalledExactlyOnceWith({
      from,
      to,
      replyTo: email,
      subject: expect.any(String),
      html: expect.any(String),
    });

    // The route never imports Stripe or requests a purchase quantity.
    // The single notice above is the only delivery, with no pack or subscription.
    const [{ subject, html }] = send.mock.calls[0];
    expect(html).toContain(name);
    expect(html).toContain(email);
    expect(html).toContain(goal);
    expect(subject + html).not.toMatch(/\b(?:packs?|subscriptions?)\b/i);
    expect(subject).toBe(`New Learn with Dobeu session request from ${name}`);
    expect(html).toContain("<h2>New Learn with Dobeu session request</h2>");
    expect(subject + html).not.toMatch(/coach/i);
  });
});
