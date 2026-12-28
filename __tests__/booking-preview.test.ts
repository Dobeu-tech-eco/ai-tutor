import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/booking/route";
import { isPreviewDeployment } from "@/lib/payment-link";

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

const owner = "owner@example.invalid";
const tester = "tester@example.invalid";
const testLink = "https://buy.stripe.com/test_fixture";

function submit(host = "tutor.dobeu.net") {
  return POST(new Request(`https://${host}/api/booking`, {
    method: "POST",
    headers: { "Content-Type": "application/json", host },
    body: JSON.stringify({ name: "Example Learner", email: "learner@example.invalid", goal: "Weekly reports" }),
  }));
}

beforeEach(() => {
  send.mockClear();
  vi.stubEnv("RESEND_API_KEY", "re_fixture");
  vi.stubEnv("BOOKING_FROM_EMAIL", "from@example.invalid");
  vi.stubEnv("BOOKING_TO_EMAIL", owner);
  vi.stubEnv("BOOKING_SANDBOX_TO_EMAIL", undefined);
  vi.stubEnv("NEXT_PUBLIC_SESSION_PAYMENT_LINK", undefined);
  vi.stubEnv("VERCEL_ENV", undefined);
});
afterEach(() => vi.unstubAllEnvs());

describe("isPreviewDeployment", () => {
  it.each([
    ["production", "tutor.dobeu.net", false],
    ["production", "ai-tutor-example.vercel.app", false],
    ["preview", "tutor.dobeu.net", true],
    ["development", "localhost:3000", true],
    ["staging", null, true],
    [undefined, "ai-tutor-example.vercel.app", true],
    ["", "AI-TUTOR-EXAMPLE.VERCEL.APP", true],
    [undefined, "tutor.dobeu.net", false],
    [undefined, "127.0.0.1:3103", false],
    [undefined, null, false],
  ])("%s at %s is %s", (env, host, expected) => {
    expect(isPreviewDeployment(env, host)).toBe(expected);
  });
});

describe("booking notices by deployment", () => {
  it.each([
    ["production", "tutor.dobeu.net"],
    ["production", "ai-tutor-example.vercel.app"],
    [undefined, "tutor.dobeu.net"],
    [undefined, "127.0.0.1:3103"],
  ])("sends to the owner when the environment is %s at %s", async (env, host) => {
    vi.stubEnv("VERCEL_ENV", env);
    // The test inbox has no effect with the live link.
    vi.stubEnv("BOOKING_SANDBOX_TO_EMAIL", tester);
    expect((await submit(host)).status).toBe(200);
    expect(send).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ to: owner }));
  });

  it.each([
    { scenario: "no preview settings", link: undefined, inbox: undefined },
    { scenario: "the live link", link: undefined, inbox: tester },
    { scenario: "no test inbox", link: testLink, inbox: undefined },
    { scenario: "an empty test inbox", link: testLink, inbox: " " },
    { scenario: "the owner's inbox as the test inbox", link: testLink, inbox: ` ${owner.toUpperCase()} ` },
    { scenario: "the owner's inbox under a display name", link: testLink, inbox: `Sandbox <${owner}>` },
  ])("stops a preview with $scenario before mail and checkout", async ({ link, inbox }) => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("NEXT_PUBLIC_SESSION_PAYMENT_LINK", link);
    vi.stubEnv("BOOKING_SANDBOX_TO_EMAIL", inbox);
    // The form opens checkout only after a successful reply.
    expect((await submit()).status).toBe(503);
    expect(send).not.toHaveBeenCalled();
  });

  it("keeps production mail with the owner even if a test link is set by mistake", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SESSION_PAYMENT_LINK", testLink);
    vi.stubEnv("BOOKING_SANDBOX_TO_EMAIL", tester);
    expect((await submit()).status).toBe(200);
    expect(send).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ to: owner }));
  });

  it.each([[tester, 200], [undefined, 503]])("never mails the owner from a local run with a test link (test inbox %s)", async (inbox, status) => {
    vi.stubEnv("VERCEL_ENV", undefined);
    vi.stubEnv("NEXT_PUBLIC_SESSION_PAYMENT_LINK", testLink);
    vi.stubEnv("BOOKING_SANDBOX_TO_EMAIL", inbox);
    expect((await submit("127.0.0.1:3103")).status).toBe(status);
    expect(send.mock.calls.map(([mail]) => mail.to)).toEqual(inbox ? [inbox] : []);
  });

  it("sends to the test inbox from a preview with a test link", async () => {
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("NEXT_PUBLIC_SESSION_PAYMENT_LINK", testLink);
    vi.stubEnv("BOOKING_SANDBOX_TO_EMAIL", tester);
    expect((await submit()).status).toBe(200);
    expect(send).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ to: tester }));
  });
});
