import { describe, expect, it, beforeEach, afterEach, vi } from "vitest";
import { POST } from "@/app/api/booking/route";
import { checkRateLimit } from "@/lib/ratelimit";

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

const REFERENCE = /^LWD-[0-9A-F]{8}$/;

function req(body: unknown, type: string | null = "application/json"): Request {
  return new Request("http://test/api/booking", {
    method: "POST",
    headers: type === null ? {} : { "Content-Type": type },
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
    vi.restoreAllMocks();
    send.mockReset().mockResolvedValue({ error: null });
  });

  function configureResend() {
    vi.stubEnv("RESEND_API_KEY", "re_test_booking");
    vi.stubEnv("BOOKING_FROM_EMAIL", "coaching@example.com");
    vi.stubEnv("BOOKING_TO_EMAIL", "bookings@example.com");
  }

  const booking = { name: "Taylor Morgan", email: "taylor@example.com", goal: "Automate reporting" };

  it("returns stealth 200 for a filled honeypot without sending email", async () => {
    configureResend();
    const res = await POST(
      req({ name: "Bot", email: "bot@x.com", goal: "spam", company: "spam co" }),
    );
    expect(res.status).toBe(200);
    // Without a confirmation the form keeps checkout closed.
    expect(await res.json()).toEqual({});
    expect(send).not.toHaveBeenCalled();
  });

  it.each([undefined, "filled"])("returns 503 when Resend is unconfigured (hidden field: %s)", async (company) => {
    const res = await POST(req({ name: "A", email: "a@b.com", goal: "focus", company }));
    expect(res.status).toBe(503);
  });

  it.each(["application/json", "application/json; charset=utf-8", "Application/JSON"])(
    "accepts a body sent as %s",
    async (type) => {
      configureResend();
      expect((await POST(req(booking, type))).status).toBe(200);
      expect(send).toHaveBeenCalledTimes(1);
    },
  );

  it.each([null, "text/plain", "text/plain; charset=application/json", "application/x-www-form-urlencoded"])(
    "returns 400 for a body sent as %s, without a notice or a use of the visitor's limit",
    async (type) => {
      configureResend();
      vi.mocked(checkRateLimit).mockClear();
      const res = await POST(req(booking, type));
      expect(res.status).toBe(400);
      expect(send).not.toHaveBeenCalled();
      expect(checkRateLimit).not.toHaveBeenCalled();
    },
  );

  it("returns 400 for invalid JSON", async () => {
    const res = await POST(
      new Request("http://test/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: "{nope",
      }),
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
    const { reference, ...rest } = await res.json();
    expect(rest).toEqual({ ok: true });
    expect(reference).toMatch(REFERENCE);
    expect(send).toHaveBeenCalledExactlyOnceWith({
      from,
      to,
      replyTo: email,
      subject: expect.any(String),
      html: expect.any(String),
      tags: [{ name: "reference", value: reference }],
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
    // Sent before checkout, so the notice must not read as a paid booking.
    expect(html).toContain(`<strong>Reference:</strong> ${reference}`);
    expect(html).toContain("<strong>Payment:</strong> not confirmed by this email.");
    expect(subject + html).not.toMatch(/coach/i);
  });

  it("gives every request its own reference", async () => {
    configureResend();
    const first = await (await POST(req(booking))).json();
    const second = await (await POST(req(booking))).json();
    expect(first.reference).not.toBe(second.reference);
  });

  it("returns 502 and does not claim success when Resend returns an error", async () => {
    configureResend();
    vi.spyOn(console, "error").mockImplementation(() => {});
    send.mockResolvedValueOnce({ error: { name: "validation_error", message: "rejected" } });

    const res = await POST(req(booking));

    expect(res.status).toBe(502);
    expect(await res.json()).toEqual({ error: "Could not send your request. Please retry." });
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("returns 500 with a retry message when sending throws", async () => {
    configureResend();
    vi.spyOn(console, "error").mockImplementation(() => {});
    send.mockRejectedValueOnce(new Error("network down"));

    const res = await POST(req(booking));

    expect(res.status).toBe(500);
    expect(await res.json()).toEqual({ error: "Unexpected error. Please retry." });
    expect(send).toHaveBeenCalledTimes(1);
  });

  it("escapes HTML in the name and goal of the booking notice", async () => {
    configureResend();
    const name = '<b>Taylor</b> & "Co"';
    const goal = '<img src=x onerror="alert(1)"> & more';

    const res = await POST(req({ ...booking, name, goal }));

    expect(res.status).toBe(200);
    const [{ html }] = send.mock.calls[0];
    expect(html).toContain("&lt;b&gt;Taylor&lt;/b&gt; &amp; &quot;Co&quot;");
    expect(html).toContain("&lt;img src=x onerror=&quot;alert(1)&quot;&gt; &amp; more");
    expect(html).not.toContain("<b>");
    expect(html).not.toContain("<img");
  });
});
