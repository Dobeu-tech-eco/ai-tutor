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

  it("draws the A4b outline: three spikes, separate lenses, no strap", () => {
    process.env.NEXT_PUBLIC_TUTOR_V2 = "1";
    const html = renderToStaticMarkup(createElement(V2Buddy));

    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain('data-face="a"');
    expect(html).toContain('data-part="crown"');
    expect(html).toContain('data-part="bridge"');
    expect(html).not.toContain('data-part="strap"');
    expect(html).toContain("#6B5CE7");
    expect(html).toContain('stroke-width="1.14"');
    expect(html).toContain('stroke-width="1.2"');
    expect(html).toContain('width="8.2"');
    expect(html).toContain('height="7.575"');
    expect(html.match(/r="2\.3"/g)?.length).toBe(2);
    expect(html.match(/r="1\.05"/g)?.length).toBe(2);
    expect(html.match(/r="0\.5"/g)?.length).toBe(3);
    expect(html).toContain("M10 29C10 17.5");
    expect(html.toLowerCase()).not.toContain("yellow");
    expect(html).not.toContain("#F4D35E");
    expect(html).not.toContain("mouth");
  });
});
