import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import Navbar from "@/components/Navbar";
import { StructuredData } from "@/components/StructuredData";
import { PRICE_LINE, SESSION_PRICE_USD } from "@/lib/session-price";
import { jsonLd, SITE_DESCRIPTION, SITE_NAME, structuredData } from "@/lib/structured-data";

type Node = Record<string, unknown> & { "@type": string; "@id": string };

function render() {
  const html = renderToStaticMarkup(createElement(StructuredData));
  const json = html.match(/^<script type="application\/ld\+json">(.*)<\/script>$/s)?.[1];
  const graph = (JSON.parse(json ?? "") as { "@graph": Node[] })["@graph"];
  const node = (type: string) => graph.find((item) => item["@type"] === type)!;
  return { html, node };
}

describe("structured data", () => {
  it("links the service and the site to one organization", () => {
    const { node } = render();
    const id = node("Organization")["@id"];
    expect(node("Service").provider).toEqual({ "@id": id });
    expect(node("WebSite").publisher).toEqual({ "@id": id });
  });

  it("prices the offer from the price the page shows", () => {
    expect(render().node("Service").offers).toEqual({
      "@type": "Offer",
      price: SESSION_PRICE_USD,
      priceCurrency: "USD",
      url: "https://tutor.dobeu.net/#book",
    });
    expect(PRICE_LINE).toContain(`$${SESSION_PRICE_USD}`);
  });

  it("states only what the page already says", () => {
    const { node, html } = render();
    expect(renderToStaticMarkup(createElement(Footer))).toContain(String(node("Organization").name));
    expect(renderToStaticMarkup(createElement(Navbar))).toContain(SITE_NAME);
    expect(renderToStaticMarkup(createElement(Hero))).toContain("one-on-one online tutorial");
    expect(node("Service").description).toBe(SITE_DESCRIPTION);
    expect(html).not.toMatch(/aggregateRating|review|address|telephone|availability/i);
  });

  it("cannot break out of its script element", () => {
    const out = jsonLd({ name: "</script><b>" });
    expect(out).not.toContain("<");
    expect(JSON.parse(out)).toEqual({ name: "</script><b>" });
    expect(jsonLd(structuredData())).not.toContain("<");
  });
});
