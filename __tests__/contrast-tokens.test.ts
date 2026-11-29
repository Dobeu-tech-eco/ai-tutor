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

describe("WCAG AA contrast tokens (PR-2)", () => {
  const css = readFileSync(resolve(__dirname, "../app/globals.css"), "utf8");
  const wordmark = token(css, "--fg-wordmark");
  const label = token(css, "--fg-section-label");

  it("header Learn with meets 3:1 on #1A1A2E", () => {
    expect(contrast(wordmark, "#1A1A2E")).toBeGreaterThanOrEqual(3);
  });

  it("footer Learn with meets 4.5:1 on #242440", () => {
    expect(contrast(wordmark, "#242440")).toBeGreaterThanOrEqual(4.5);
  });

  it("YOUR 1-ON-1 SETUP meets 4.5:1 on #1A1A2E", () => {
    expect(contrast(label, "#1A1A2E")).toBeGreaterThanOrEqual(4.5);
  });
});
