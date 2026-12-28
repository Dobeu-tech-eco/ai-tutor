import { describe, expect, it } from "vitest";
import { bookingRequestSchema } from "@/lib/validation";

describe("bookingRequestSchema", () => {
  it("accepts a valid booking", () => {
    const r = bookingRequestSchema.safeParse({
      name: "Maya",
      email: "maya@example.com",
      goal: "Automate my client follow-ups with AI",
    });
    expect(r.success).toBe(true);
  });

  it("rejects an invalid email", () => {
    const r = bookingRequestSchema.safeParse({
      name: "Maya",
      email: "not-an-email",
      goal: "x",
    });
    expect(r.success).toBe(false);
  });

  it("rejects an empty goal", () => {
    const r = bookingRequestSchema.safeParse({
      name: "Maya",
      email: "maya@example.com",
      goal: "   ",
    });
    expect(r.success).toBe(false);
  });

  it("accepts a filled honeypot (route handles it silently)", () => {
    const r = bookingRequestSchema.safeParse({
      name: "Bot",
      email: "bot@example.com",
      goal: "spam",
      company: "spammy co",
    });
    expect(r.success).toBe(true);
  });
});

describe("booking email address", () => {
  const accepts = (email: string) =>
    bookingRequestSchema.safeParse({ name: "Maya", email, goal: "x" }).success;

  it.each(["maya+work@example.com", "o'neil@example.co.uk", "  maya@example.com  "])(
    "accepts %s", (email) => { expect(accepts(email)).toBe(true); });

  it.each([
    ["a line break", "maya@example.com\r\nBcc: other@example.com"],
    ["a list", "maya@example.com,other@example.com"],
    ["a display name", "Maya <maya@example.com>"],
    ["an invisible character", "maya\u200b@example.com"],
    ["a text direction mark", "maya\u202e@example.com"],
    ["more than 254 characters", `${"a".repeat(250)}@example.com`],
  ])("rejects %s", (_label, email) => { expect(accepts(email)).toBe(false); });
});
