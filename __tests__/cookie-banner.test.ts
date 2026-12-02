import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { CookieBanner } from "@/components/CookieBanner";

function source(path: string) {
  return readFileSync(resolve(__dirname, "..", path), "utf8");
}

// With no window/cookie (node render) the banner is undecided and renders open.
const markup = renderToStaticMarkup(createElement(CookieBanner));

describe("open consent banner", () => {
  it("renders the banner with its test id", () => {
    expect(markup).toContain('data-testid="cookie-banner"');
  });

  it("offers Decline and Accept all as equal-weight buttons", () => {
    expect(markup).toMatch(
      /<button[^>]*class="ds-btn-ghost"[^>]*>\s*Decline\s*<\/button>/,
    );
    expect(markup).toMatch(
      /<button[^>]*class="ds-btn-primary"[^>]*>\s*Accept all\s*<\/button>/,
    );
    expect(markup.match(/>\s*Decline\s*</g)).toHaveLength(1);
    expect(markup.match(/>\s*Accept all\s*</g)).toHaveLength(1);
    expect(markup).not.toMatch(/class="cookie-text-btn"[^>]*>\s*Decline\s*</);
  });
});

describe("compact mobile layout and ink fill (globals.css)", () => {
  const css = source("app/globals.css");

  it("keeps Accept all on one line and ink-colored on every page", () => {
    expect(css).toMatch(
      /\.cookie-banner \.ds-btn-primary,\s*\.cookie-panel \.ds-btn-primary \{[\s\S]*?background:\s*#131221[\s\S]*?white-space:\s*nowrap/,
    );
    // Default fill must not be scoped to the landing only (that left 404 /
    // request-received violet). A landing :hover colour rule is fine.
    const landing = source("app/landing.css");
    expect(landing).not.toMatch(
      /body:has\(\.lp\) \.cookie-banner \.ds-btn-primary,\s*\.cookie-panel \.ds-btn-primary \{[\s\S]*?background:\s*#131221/,
    );
  });

  it("stacks the small-screen banner and lays the actions out as two equal columns", () => {
    expect(css).toMatch(/@media \(max-width: 639px\)/);
    expect(css).toMatch(
      /@media \(max-width: 639px\)[\s\S]*\.cookie-banner[\s\S]*flex-direction:\s*column/,
    );
    expect(css).toMatch(
      /\.cookie-banner \.cookie-actions[\s\S]*grid-template-columns:\s*1fr 1fr/,
    );
  });
});

describe("reserved banner space (landing.css)", () => {
  const landing = source("app/landing.css");
  const globals = source("app/globals.css");

  it("reserves at least the banner height plus 16px via --cookie-banner-space", () => {
    expect(landing).toMatch(/--cookie-banner-space:\s*max\(\s*112px\s*,\s*7rem\s*\)/);
    expect(landing).toMatch(/--cookie-banner-space:\s*max\(\s*136px\s*,\s*8\.5rem\s*\)/);
    expect(landing).toMatch(/padding-bottom:\s*var\(--cookie-banner-space\)/);
    expect(landing).toMatch(/scroll-padding-bottom:\s*var\(--cookie-banner-space\)/);
    expect(globals).toMatch(
      /padding:\s*72px 20px max\(96px, var\(--cookie-banner-space/,
    );
  });
});
