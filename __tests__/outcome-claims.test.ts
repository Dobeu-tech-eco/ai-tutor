import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const FILES = [
  "components/Hero.tsx",
  "components/WhoItsFor.tsx",
  "components/HowItWorks.tsx",
  "components/SessionFacts.tsx",
];

const HEADINGS = [
  "Help with the admin that eats your week",
  "A closer look at the tools you already pay for",
  "Workflows built around your tools",
] as const;

const BODIES = [
  "We start with the drafting, research and admin that eat your week, and aim to hand some of it off from the first session.",
  "Where it makes sense, we look for subscriptions and manual steps an AI workflow could replace, so you can judge the cost difference yourself.",
  "A well set-up workflow is easier to improve as you use it and as tools get better.",
  "Our goal for session one: at least one AI workflow set up on your real tools.",
] as const;

const FORBIDDEN = [
  "Fewer hours on admin",
  "Leaner tool costs",
  "Workflows you can build on",
  "Practical skills you can keep using.",
  "Hand off repetitive drafting, research and follow-ups.",
  "audit-ready",
  "Baldor",
] as const;

function sources() {
  return FILES.map((file) => readFileSync(resolve(__dirname, "..", file), "utf8"))
    .join("\n")
    .replaceAll("&apos;", "'");
}

describe("CLO goal-language headings", () => {
  const text = sources();

  it.each(HEADINGS)("includes the heading %j", (heading) => {
    expect(text).toContain(heading);
  });

  it.each(BODIES)("includes the hedged line %j", (line) => {
    expect(text).toContain(line);
  });

  it.each(FORBIDDEN)("does not promise %j", (claim) => {
    expect(text).not.toContain(claim);
  });
});
