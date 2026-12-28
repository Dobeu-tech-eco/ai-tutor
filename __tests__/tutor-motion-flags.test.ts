import { afterEach, describe, expect, it, vi } from "vitest";
import { isTutorLightMotionEnabled, isTutorMotionIdeasEnabled } from "@/lib/tutor-flags";

afterEach(() => vi.unstubAllEnvs());

describe.each([
  ["NEXT_PUBLIC_TUTOR_LIGHT_MOTION", isTutorLightMotionEnabled],
  ["NEXT_PUBLIC_TUTOR_MOTION_IDEAS", isTutorMotionIdeasEnabled],
] as const)("%s", (name, enabled) => {
  it("is off unless set to 1", () => {
    for (const value of [undefined, "", "0", "true"]) {
      vi.stubEnv(name, value);
      expect(enabled()).toBe(false);
    }
    vi.stubEnv(name, "1");
    expect(enabled()).toBe(true);
  });
});
