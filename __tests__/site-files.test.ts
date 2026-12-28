import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { SITE_DESCRIPTION } from "@/lib/structured-data";

function source(path: string) {
  return readFileSync(resolve(__dirname, "..", path), "utf8");
}

describe("web manifest", () => {
  it("describes the site the way the page metadata does", () => {
    expect(JSON.parse(source("public/site.webmanifest")).description).toBe(SITE_DESCRIPTION);
  });
});
