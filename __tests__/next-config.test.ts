import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const load = async () => (await import("@/next.config.mjs")).default;

describe("payment link at build time", () => {
  beforeEach(() => vi.resetModules());
  afterEach(() => vi.unstubAllEnvs());

  it("refuses a production build with a test link", async () => {
    vi.stubEnv("VERCEL_ENV", "production");
    vi.stubEnv("NEXT_PUBLIC_SESSION_PAYMENT_LINK", "https://buy.stripe.com/test_fixture");
    await expect(load()).rejects.toThrow("Stripe test link");
  });

  it.each([
    ["production", undefined, ""],
    ["preview", "https://buy.stripe.com/test_fixture", "https://buy.stripe.com/test_fixture"],
    [undefined, undefined, ""],
  ])("builds for %s with %s and fixes the value", async (env, link, fixed) => {
    vi.stubEnv("VERCEL_ENV", env);
    vi.stubEnv("NEXT_PUBLIC_SESSION_PAYMENT_LINK", link);
    expect((await load()).env?.NEXT_PUBLIC_SESSION_PAYMENT_LINK).toBe(fixed);
  });
});
