import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { PRIVACY_REDIRECT, TERMS_REDIRECT } from "@/lib/redirects";
import { SESSION_PRICE_USD } from "@/lib/session-price";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/structured-data";

function source(path: string) {
  return readFileSync(resolve(__dirname, "..", path), "utf8");
}

describe("llms.txt", () => {
  const text = source("public/llms.txt");

  it("quotes the price the page shows", () => {
    expect(text.match(/\$\d+/g)).toEqual([`$${SESSION_PRICE_USD}`]);
  });

  it("links only to the landing, booking, terms and privacy pages", () => {
    expect([...text.matchAll(/\]\((.*?)\)/g)].map((match) => match[1])).toEqual([
      `${SITE_URL}/`,
      `${SITE_URL}/#book`,
      TERMS_REDIRECT,
      PRIVACY_REDIRECT,
    ]);
  });
});

describe("web manifest", () => {
  it("describes the site the way the page metadata does", () => {
    expect(JSON.parse(source("public/site.webmanifest")).description).toBe(SITE_DESCRIPTION);
  });
});
