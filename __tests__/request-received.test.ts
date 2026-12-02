import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import RequestReceivedPage from "@/app/request-received/page";

it("renders the updated request-received copy and links", () => {
  const html = renderToStaticMarkup(createElement(RequestReceivedPage));

  expect(html).toContain("Thanks — we&#x27;ve got it.");
  expect(html).toContain("within 2 business days");
  expect(html).toContain(
    '<p class="followup-copy">Your session is one 60-minute Learn with Dobeu session for $249, charged at booking. No other sessions or packages are included.</p>' +
      '<p class="followup-copy">We&#x27;ll reach out within 2 business days to set your session time. If we can&#x27;t find a time within 30 days, you&#x27;ll get a full refund.</p>',
  );
  expect(html).toContain('href="mailto:jeremyw@dobeu.net">jeremyw@dobeu.net</a>');
  expect(html).toContain('href="/terms">Session Terms</a>');
  expect(html).not.toMatch(/within a day|confirmation email|no payment is taken/i);
  expect(html).toContain('class="site-head"');
  expect(html).toContain("Learn with Dobeu");
  expect(html).toContain("<footer");
});

it("reserves cookie banner space under the footer on the follow-up shell", () => {
  const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");
  expect(css).toMatch(
    /body:not\(:has\(\.lp\)\)\s*\{[\s\S]*?padding-bottom:\s*var\(--cookie-banner-space/,
  );
});

it("underlines in-body Session Terms and email links at 40% and leaves footer nav plain", () => {
  const css = readFileSync(join(process.cwd(), "app/globals.css"), "utf8");
  expect(css).toMatch(
    /\.followup-copy a,[\s\S]*?\.lp \.price a \{[\s\S]*?text-decoration:\s*underline;[\s\S]*?text-decoration-thickness:\s*1px;[\s\S]*?text-underline-offset:\s*0\.2em;[\s\S]*?text-decoration-color:\s*color-mix\(in srgb, currentColor 40%, transparent\)/,
  );
  expect(css).toMatch(
    /\.followup-copy a:hover,[\s\S]*?:focus-visible[\s\S]*?text-decoration-color:\s*currentColor/,
  );
  expect(css).toMatch(/footer nav a,[\s\S]*?footer p a \{[\s\S]*?text-decoration:\s*none;/);
});
