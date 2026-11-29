import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it } from "vitest";
import V2Buddy from "@/components/V2Buddy";

describe("V2Buddy face", () => {
  const original = process.env.NEXT_PUBLIC_TUTOR_V2;

  afterEach(() => {
    if (original === undefined) {
      delete process.env.NEXT_PUBLIC_TUTOR_V2;
    } else {
      process.env.NEXT_PUBLIC_TUTOR_V2 = original;
    }
  });

  it("renders nothing while the flag is off", () => {
    delete process.env.NEXT_PUBLIC_TUTOR_V2;
    expect(renderToStaticMarkup(createElement(V2Buddy))).toBe("");
  });

  it("draws a purple outline with a crown, and straps only on variant A", () => {
    process.env.NEXT_PUBLIC_TUTOR_V2 = "1";
    const html = renderToStaticMarkup(createElement(V2Buddy));

    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('data-face="a"');
    expect(html).toContain('data-part="crown"');
    expect(html).toContain('data-part="strap"');
    expect(html.match(/data-part="strap"/g)?.length).toBe(1);
    expect(html).toContain("#6B5CE7");
    expect(html.toLowerCase()).not.toContain("yellow");
    expect(html).not.toContain("#F4D35E");
    expect(html).not.toContain("mouth");
  });
});
