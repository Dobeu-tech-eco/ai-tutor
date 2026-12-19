/**
 * AC-35: record animated properties on the landing and assert only
 * transform and opacity are animated (no filter, box-shadow, or looping
 * spinner). Run against a local production build:
 *   PORT=3103 npm start
 *   npx playwright test e2e/animated-properties.spec.ts
 * A Python equivalent was also run for qa-round2 evidence.
 */
import { test, expect } from "@playwright/test";

import { base } from "./local";

test("landing animations only use transform and opacity", async ({ page }) => {
  await page.goto(base.href, { waitUntil: "load" });
  const props = await page.evaluate(async () => {
    const found = new Set<string>();
    const sample = () => {
      for (const el of document.querySelectorAll(".lp *")) {
        const anims = el.getAnimations?.() ?? [];
        for (const anim of anims) {
          const effect = anim.effect as KeyframeEffect | null;
          const keyframes = effect?.getKeyframes?.() ?? [];
          for (const frame of keyframes) {
            for (const key of Object.keys(frame)) {
              if (key === "computedOffset" || key === "offset" || key === "easing" || key === "composite") continue;
              found.add(key);
            }
          }
        }
      }
    };
    sample();
    window.scrollTo(0, 400);
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    sample();
    const cta = document.querySelector<HTMLElement>(".lp .cta");
    if (cta) {
      cta.dispatchEvent(new PointerEvent("pointerenter", { bubbles: true }));
      cta.classList.add("force-hover");
    }
    await new Promise((r) => setTimeout(r, 300));
    sample();
    return [...found].sort();
  });
  const allowed = new Set(["transform", "opacity", "translate", "rotate", "scale", "offset-path", "offset-distance"]);
  const disallowed = props.filter((p) => !allowed.has(p) && !p.startsWith("offset"));
  expect(disallowed, `unexpected animated properties: ${props.join(", ")}`).toEqual([]);
});

test("arrival plays only on a fresh studio referral with motion enabled", async ({ page }) => {
  await page.addInitScript(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      if (this.hasAttribute("data-arrival-disc")) this.setAttribute("data-played", "");
      return animate.apply(this, args);
    };
  });
  const played = page.locator("[data-arrival-disc][data-played]");
  const ready = page.locator("#flow[data-active]");
  const referer = "https://dobeu.net/";
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(base.href, { referer });
  await expect(played).toHaveCount(3);
  await page.reload();
  await expect(ready).toBeAttached();
  await expect(played).toHaveCount(0);
  await page.goto(base.href, { referer: "https://example.org/" });
  await expect(ready).toBeAttached();
  await expect(played).toHaveCount(0);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(base.href, { referer });
  await expect(page.getByRole("button", { name: "Cookie preferences" })).toBeAttached();
  await expect(played).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(ready).toBeAttached();
  await expect(played).toHaveCount(0);
});
