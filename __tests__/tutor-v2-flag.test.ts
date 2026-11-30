import { afterEach, describe, expect, it, vi } from "vitest";
import { isTutorOverlapEnabled, isTutorV2Enabled } from "@/lib/tutor-flags";

describe("isTutorOverlapEnabled", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("defaults to off independently of Tutor V2", () => {
    vi.stubEnv("NEXT_PUBLIC_TUTOR_OVERLAP", undefined);
    vi.stubEnv("NEXT_PUBLIC_TUTOR_V2", "1");
    expect(isTutorOverlapEnabled()).toBe(false);
  });

  it("opts in only for the exact string 1", () => {
    for (const value of ["", "0", "true", "on", " 1"]) {
      vi.stubEnv("NEXT_PUBLIC_TUTOR_OVERLAP", value);
      expect(isTutorOverlapEnabled()).toBe(false);
    }
    vi.stubEnv("NEXT_PUBLIC_TUTOR_OVERLAP", "1");
    expect(isTutorOverlapEnabled()).toBe(true);
  });
});

describe("isTutorV2Enabled", () => {
  const original = process.env.NEXT_PUBLIC_TUTOR_V2;

  afterEach(() => {
    if (original === undefined) {
      delete process.env.NEXT_PUBLIC_TUTOR_V2;
    } else {
      process.env.NEXT_PUBLIC_TUTOR_V2 = original;
    }
  });

  it("is off by default", () => {
    delete process.env.NEXT_PUBLIC_TUTOR_V2;
    expect(isTutorV2Enabled()).toBe(false);
  });

  it("is off for any value other than the exact string 1", () => {
    for (const value of ["", "0", "true", "on", "yes"]) {
      process.env.NEXT_PUBLIC_TUTOR_V2 = value;
      expect(isTutorV2Enabled()).toBe(false);
    }
  });

  it("is on only when NEXT_PUBLIC_TUTOR_V2 is 1", () => {
    process.env.NEXT_PUBLIC_TUTOR_V2 = "1";
    expect(isTutorV2Enabled()).toBe(true);
  });
});
