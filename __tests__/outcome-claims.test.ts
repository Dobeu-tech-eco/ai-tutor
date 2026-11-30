import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const FILES = [
  "components/Hero.tsx",
  "components/WhoItsFor.tsx",
  "components/HowItWorks.tsx",
  "components/overlap/OverlapStory.tsx",
];

const CLAIMS = [
  "We start with the drafting, research and admin that eat your week, and aim to hand some of it off from the first session.",
  "Where it makes sense, we look for subscriptions and manual steps an AI workflow could replace, so you can judge the cost difference yourself.",
  "Hand off repetitive drafting, research and follow-ups.",
  "Fewer hours on admin",
  "Leaner tool costs",
  "A setup built around your tools and work, so it's easier to keep using.",
  "A proper setup is easier to keep using.",
  "Our goal for session one: at least one AI workflow set up on your real tools.",
  "Three steps. One session. A real workflow set up.",
  "You leave with what we set up, a short playbook, and next steps.",
  "A well set-up workflow is easier to improve as you use it and as tools get better.",
  "Practical skills you can keep using.",
  "You leave with a workflow set up on your own tools.",
  "Workflows you can build on.",
] as const;

function sources() {
  return FILES.map((file) => readFileSync(resolve(__dirname, "..", file), "utf8"))
    .join("\n")
    .replaceAll("&apos;", "'");
}

describe("Legal item 17 replacement copy", () => {
  const text = sources();

  it.each(CLAIMS)("includes the replacement %j", (claim) => {
    expect(text).toContain(claim);
  });

  it("keeps each repeated replacement everywhere it was required", () => {
    const count = (needle: string) => text.split(needle).length - 1;
    expect(count("Fewer hours on admin")).toBe(3);
    expect(count("Leaner tool costs")).toBe(3);
    expect(count("Practical skills you can keep using.")).toBe(3);
  });
});
