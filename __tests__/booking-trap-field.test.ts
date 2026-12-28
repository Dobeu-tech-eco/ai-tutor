import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import BookingForm from "@/components/BookingForm";

describe("hidden form field", () => {
  const html = renderToStaticMarkup(createElement(BookingForm));
  const names = [...html.matchAll(/<(?:input|textarea)[^>]*\bname="([^"]+)"/g)].map((match) => match[1]);

  it("has no name that a browser would autofill", () => {
    const hidden = names.filter((name) => !["name", "email", "goal", "agree"].includes(name ?? ""));
    expect(hidden).toEqual(["leave-blank"]);
    expect(html).not.toMatch(/organi[sz]ation|company"/i);
  });

  it("stays out of the tab order and the accessibility tree", () => {
    expect(html).toMatch(/<div class="hp" aria-hidden="true">/);
    expect(html).toMatch(/name="leave-blank"[^>]*tabindex="-1"|tabindex="-1"[^>]*name="leave-blank"/i);
  });
});
