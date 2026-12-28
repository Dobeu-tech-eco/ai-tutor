/** Fails when docs/design/system.md drifts from the CSS tokens or components. */
import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(resolve(__dirname, "..", path), "utf8");
const doc = read("docs/design/system.md");

/** Drops comments and @media blocks, leaving the unconditional rules. */
function baseRules(css: string) {
  let out = css.replace(/\/\*[\s\S]*?\*\//g, "");
  for (let at = out.indexOf("@media"); at >= 0; at = out.indexOf("@media")) {
    let end = out.indexOf("{", at) + 1;
    for (let depth = 1; depth; end += 1) {
      if (end >= out.length) throw new Error("Unclosed @media block");
      depth += out[end] === "{" ? 1 : out[end] === "}" ? -1 : 0;
    }
    out = out.slice(0, at) + out.slice(end);
  }
  return [...out.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => ({
    selectors: m[1].split(";").pop()!.split(",").map((s) => s.trim()),
    body: m[2],
  }));
}

const sheets = [read("app/globals.css"), read("app/tokens.css")].map(baseRules);

function tokens(mode: "light" | "dark") {
  const values = new Map<string, string>();
  for (const selector of [":root", `:root[data-mode="${mode}"]`]) {
    for (const rules of sheets) {
      for (const rule of rules.filter((r) => r.selectors.includes(selector))) {
        for (const m of rule.body.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) values.set(m[1], m[2].trim());
      }
    }
  }
  return values;
}

const modes = { light: tokens("light"), dark: tokens("dark") };

function resolved(values: Map<string, string>, name: string): string {
  const value = values.get(name);
  if (value === undefined) throw new Error(`missing token ${name}`);
  const alias = value.match(/^var\((--[\w-]+)\)$/);
  return alias ? resolved(values, alias[1]) : value;
}

/** Cells of each `token` row between a marker comment and the closing marker. */
function rows(marker: string) {
  const sections = [...doc.matchAll(new RegExp(`<!-- ${marker} -->([\\s\\S]*?)<!-- /`, "g"))];
  return sections
    .flatMap((section) => section[1].split("\n"))
    .filter((line) => line.startsWith("| `--"))
    .map((line) => line.split("|").slice(1, -1).map((cell) => cell.trim()));
}

const code = (cell: string) => cell.match(/`([^`]+)`/)![1];
const same = (value: string) => value.toLowerCase().replace(/\s+/g, "");

type Rgb = [number, number, number, number];

function rgba(value: string): Rgb {
  const hex = value.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1];
  if (hex) {
    const full = hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex;
    return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)).concat(1) as Rgb;
  }
  const [r, g, b, a] = value.match(/[\d.]+/g)!.map(Number);
  return [r, g, b, value.includes("%") ? a / 100 : (a ?? 1)];
}

function contrast(fg: string, bg: string) {
  const back = rgba(bg);
  const front = rgba(fg);
  const lum = (channels: number[]) =>
    channels
      .map((c) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4))
      .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const mixed = [0, 1, 2].map((i) => front[i] * front[3] + back[i] * (1 - front[3]));
  const [a, b] = [lum(mixed), lum(back.slice(0, 3))].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}

describe("design system reference", () => {
  const colours = rows("tokens:colour");
  const sizes = rows("tokens:size");

  it("lists colour tokens with the values in the CSS", () => {
    expect(colours.length).toBeGreaterThan(0);
    for (const [name, light, dark] of colours) {
      expect([name, same(code(light))]).toEqual([name, same(resolved(modes.light, code(name)))]);
      expect([name, same(code(dark))]).toEqual([name, same(resolved(modes.dark, code(name)))]);
    }
  });

  it("lists size and motion tokens with the values in the CSS", () => {
    for (const [name, value] of sizes) {
      expect([name, code(value)]).toEqual([name, resolved(modes.light, code(name))]);
    }
  });

  it("covers every token in app/tokens.css", () => {
    const listed = new Set([...colours, ...sizes].map(([name]) => code(name)));
    const declared = [...read("app/tokens.css").matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]);
    expect(declared.filter((name) => !listed.has(name))).toEqual([]);
  });

  it("states the contrast ratios the tokens give", () => {
    const pairs = rows("contrast");
    expect(pairs.length).toBeGreaterThan(0);
    for (const [fg, bg, light, dark] of pairs) {
      for (const [mode, stated] of [["light", light], ["dark", dark]] as const) {
        const values = modes[mode];
        const ratio = contrast(resolved(values, code(fg)), resolved(values, code(bg)));
        expect([fg, bg, mode, ratio.toFixed(2)]).toEqual([fg, bg, mode, stated]);
      }
    }
  });

  it("names every component file", () => {
    const files = readdirSync(resolve(__dirname, "../components"), { recursive: true, encoding: "utf8" })
      .filter((file) => /\.(tsx?|css)$/.test(file))
      .map((file) => file.replaceAll("\\", "/"));
    expect(files.filter((file) => !doc.includes(`\`${file}\``))).toEqual([]);
  });
});
