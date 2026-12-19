import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { HEADER_UNSTICK_RATIO, headerShouldUnstick } from "@/lib/header-stick";

describe("headerShouldUnstick", () => {
  it("keeps the default 80px header sticky on a 390×844 phone", () => {
    expect(headerShouldUnstick(80, 844)).toBe(false);
  });

  it("unsticks when the header is taller than 20% of the viewport", () => {
    expect(HEADER_UNSTICK_RATIO).toBe(0.2);
    expect(headerShouldUnstick(190, 844)).toBe(true);
    expect(headerShouldUnstick(168, 844)).toBe(false);
    expect(headerShouldUnstick(169, 844)).toBe(true);
  });

  it("does not unstick on invalid measurements", () => {
    expect(headerShouldUnstick(200, 0)).toBe(false);
    expect(headerShouldUnstick(0, 844)).toBe(false);
  });
});

describe("sticky header CSS", () => {
  const css = readFileSync(resolve(__dirname, "../app/landing.css"), "utf8");

  it("is sticky by default and anchors the track when data-unstick is set", () => {
    expect(css).toMatch(/\.site-head \{[\s\S]*?position:\s*sticky/);
    expect(css).toMatch(/\.site-head\[data-unstick\] \{[\s\S]*?position:\s*relative/);
  });
});
