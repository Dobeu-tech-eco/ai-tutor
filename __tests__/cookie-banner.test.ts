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
  const landing = source("app/landing.css");
  const tokens = source("app/tokens.css");

  it("keeps Accept all on one line and ink-colored on every page", () => {
    expect(css).toMatch(
      /\.cookie-banner \.ds-btn-primary,\s*\.cookie-panel \.ds-btn-primary \{[\s\S]*?background:\s*var\(--ink\)[\s\S]*?white-space:\s*nowrap/,
    );
    expect(tokens).toMatch(/--ink-hover:\s*#0c0b16/);
    expect(css).toMatch(/background:\s*var\(--ink-hover\)/);
    expect(landing).toMatch(/background:\s*var\(--ink-hover\)/);
    expect(landing).not.toMatch(/#0c0b16/);
    // Default fill must not be scoped to the landing only (that left 404 /
    // request-received violet). A landing :hover colour rule is fine.
    expect(landing).not.toMatch(
      /body:has\(\.lp\) \.cookie-banner \.ds-btn-primary,\s*\.cookie-panel \.ds-btn-primary \{[\s\S]*?background:\s*(#131221|var\(--ink\))/,
    );
  });


  it("scales Decline and Accept all with rem type and a 2.75rem hit target", () => {
    expect(css).toMatch(
      /\.cookie-banner :is\(\.ds-btn-primary, \.ds-btn-ghost\) \{[\s\S]*?font-size:\s*0\.8125rem;[\s\S]*?min-height:\s*2\.75rem;/,
    );
    expect(css).not.toMatch(/\.cookie-banner :is\(\.ds-btn-primary, \.ds-btn-ghost\) \{[\s\S]*?font-size:\s*13px;/);
    expect(css).toMatch(
      /\.cookie-banner \.cookie-actions \.ds-btn-ghost,[\s\S]*?flex:\s*1 1 calc\(50% - 0\.25rem\)/,
    );
  });

  it("sets banner type in rem and keeps a single action row on small screens", () => {
    expect(css).toMatch(/\.cookie-banner \{[\s\S]*?font:\s*400 0\.75rem\//);
    expect(css).toMatch(/@media \(max-width: 639px\)/);
    expect(css).toMatch(
      /@media \(max-width: 639px\)[\s\S]*\.cookie-banner[\s\S]*flex-direction:\s*row/,
    );
    expect(css).not.toMatch(
      /@media \(max-width: 639px\)[\s\S]*\.cookie-banner[\s\S]*flex-direction:\s*column/,
    );
  });
});

describe("reserved banner space (landing.css)", () => {
  const landing = source("app/landing.css");
  const globals = source("app/globals.css");

  it("reserves at least the banner height plus 16px via --cookie-banner-space", () => {
    expect(landing).toMatch(/--cookie-banner-space:\s*max\(\s*88px\s*,\s*5\.5rem\s*\)/);
    expect(landing).toMatch(/padding-bottom:\s*var\(--cookie-banner-space\)/);
    expect(landing).toMatch(/scroll-padding-bottom:\s*var\(--cookie-banner-space\)/);
    expect(globals).toMatch(/var\(--cookie-banner-space/);
  });
});
