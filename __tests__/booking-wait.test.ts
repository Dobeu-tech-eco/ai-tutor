import { describe, expect, it } from "vitest";
import { waitTime } from "@/components/BookingForm";

describe("the wait shown after too many requests", () => {
  it.each([
    [1, "about 1 minute"],
    [60, "about 1 minute"],
    [61, "about 2 minutes"],
    [300, "about 5 minutes"],
    [3600, "about 60 minutes"],
  ])("rounds %i seconds up", (seconds, expected) => {
    expect(waitTime(seconds, null)).toBe(expected);
  });

  it.each([undefined, null, "120", 0, -30, Number.NaN, Number.POSITIVE_INFINITY, 3601])(
    "uses the header when the reply says %s",
    (fromBody) => {
      expect(waitTime(fromBody, "120")).toBe("about 2 minutes");
    },
  );

  it.each([null, "", "0", "-5", "soon", "Wed, 21 Oct 2026 07:28:00 GMT", "999999"])(
    "stays vague when neither is usable (header %j)",
    (header) => {
      expect(waitTime(undefined, header)).toBe("a few minutes");
    },
  );
});
