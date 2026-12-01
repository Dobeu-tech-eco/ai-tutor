import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function lin(c: number) {
  const x = c / 255;
  return x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
}
function lum(hex: string) {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}
function contrast(fg: string, bg: string) {
  const [a, b] = [lum(fg), lum(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

function token(css: string, name: string) {
  const m = css.match(new RegExp(`${name}:\\s*(#[0-9A-Fa-f]{6})`));
  if (!m) throw new Error(`missing ${name}`);
  return m[1];
}

function ruleBlock(css: string, header: string) {
  const start = css.indexOf(header);
  if (start < 0) throw new Error(`missing ${header}`);
  const open = css.indexOf("{", start);
  const close = css.indexOf("}", open);
  return css.slice(open + 1, close);
}

describe("Look C contrast tokens", () => {
  const css = readFileSync(resolve(__dirname, "../app/globals.css"), "utf8");

  it("keeps amber as a decorative fill, not as type", () => {
    expect(token(css, "--brand-amber-warm")).toBe("#F4A261");
    expect(ruleBlock(css, ':root[data-mode="dark"]')).not.toContain("--brand-amber-warm");
    expect(css).toContain("text-transform: none");
    expect(css).toContain("color: var(--fg-eyebrow)");
  });

  it("light text meets 4.5:1 on white", () => {
    const light = ruleBlock(css, ':root[data-mode="light"]');
    const eyebrow = token(light, "--fg-eyebrow");
    const reject = token(light, "--fg-reject");
    expect(contrast("#131221", "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(eyebrow, "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(reject, "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
    expect(contrast("#60606C", "#FFFFFF")).toBeGreaterThanOrEqual(4.5);
  });

  it("dark text and links meet 4.5:1 on #131221", () => {
    const dark = ruleBlock(css, ':root[data-mode="dark"]');
    expect(contrast(token(dark, "--fg-wordmark"), "#131221")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token(dark, "--fg-section-label"), "#131221")).toBeGreaterThanOrEqual(4.5);
    expect(contrast(token(dark, "--fg-eyebrow"), "#131221")).toBeGreaterThanOrEqual(4.5);
    expect(dark).toContain("--fg-eyebrow:      #9C9CA8");
  });
});
