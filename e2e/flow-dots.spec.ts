/**
 * The hero example's step dots sit on its curve, are painted, stay under the
 * logo mark, and hiding them moves nothing.
 */
import { expect, test, type Page } from "@playwright/test";

import { base } from "./local";

test.use({ serviceWorkers: "block" });

test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin !== base.origin || url.pathname.startsWith("/api/")) return route.abort();
    return route.continue();
  });
});

async function open(page: Page, width: number) {
  await page.setViewportSize({ width, height: 900 });
  await page.goto(base.href);
  await page.addStyleTag({ content: ".cookie-banner { display: none !important; }" });
  await page.evaluate(() => document.fonts.ready);
  // Desktop shows the workflow in the sticky hero; narrower screens scroll to it.
  await page.evaluate(() => {
    const top = document.getElementById("flow")!.getBoundingClientRect().top + scrollY;
    scrollTo(0, innerWidth >= 960 ? 0 : top - 90);
  });
}

/** Distance in screen pixels from each dot's centre to the nearest point of the curve. */
const offCurve = (page: Page) => page.evaluate(() => {
  const points = Array.from(document.querySelectorAll<SVGPathElement>(".flow-route path"), (path) => {
    const matrix = path.getScreenCTM()!;
    const length = path.getTotalLength();
    return Array.from({ length: 801 }, (_, step) => (
      path.getPointAtLength((length * step) / 800).matrixTransform(matrix)
    ));
  }).flat();
  return Array.from(document.querySelectorAll("#flow .node"), (node) => {
    const box = node.getBoundingClientRect();
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    return Math.min(...points.map((point) => Math.hypot(point.x - x, point.y - y)));
  });
});

async function expectOnCurve(page: Page) {
  const distances = await offCurve(page);
  expect(distances).toHaveLength(4);
  for (const distance of distances) expect(distance).toBeLessThan(1.5);
}

/** For each dot, whether hiding it changes any pixel where it is. */
async function painted(page: Page) {
  const result: boolean[] = [];
  for (const dot of await page.locator("#flow .node").all()) {
    const box = await dot.boundingBox();
    if (!box) {
      result.push(false);
      continue;
    }
    const clip = { x: box.x - 1, y: box.y - 1, width: box.width + 2, height: box.height + 2 };
    const shown = await page.screenshot({ clip });
    await dot.evaluate((node: HTMLElement) => { node.style.opacity = "0"; });
    const hidden = await page.screenshot({ clip });
    await dot.evaluate((node: HTMLElement) => { node.style.removeProperty("opacity"); });
    result.push(!shown.equals(hidden));
  }
  return result;
}

/** Position and size of everything in the landing except the dots. */
const boxes = (page: Page) => page.evaluate(() => Array.from(
  document.querySelectorAll(".lp *:not(.node)"),
  (element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return [x, y, width, height];
  },
));

for (const width of [320, 390, 768, 960, 1440]) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`step dots with reduced motion at ${width}px, ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ reducedMotion: "reduce", colorScheme });
      await open(page, width);
      await expectOnCurve(page);
      // The mark rests on the first step and covers that dot completely.
      expect(await painted(page)).toEqual([false, true, true, true]);
      const before = await boxes(page);
      await page.addStyleTag({ content: "#flow .node { visibility: hidden !important; }" });
      expect(await boxes(page)).toEqual(before);
    });
  }

  test(`step dots with motion at ${width}px`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await open(page, width);
    await expect(page.locator("#flow[data-active]")).toBeAttached();
    await expectOnCurve(page);
    // Scroll to the middle of the travel, away from both resting places.
    await page.evaluate(() => {
      const flow = document.getElementById("flow")!.getBoundingClientRect();
      const hero = document.getElementById("hero")!.getBoundingClientRect();
      scrollTo(0, innerWidth >= 960
        ? (hero.height - innerHeight) / 2
        : flow.top + scrollY - innerHeight * 0.82 + (flow.height + innerHeight * 0.12) / 2);
    });
    // The travel is smoothed, so wait for it to reach a middle step.
    await expect(page.locator("#flow li:is(:nth-child(2), :nth-child(3))[data-current]")).toHaveCount(1);
    await expect(page.locator("#flow .node:visible")).toHaveCount(4);
    await expectOnCurve(page);
    // A travelling disc may be passing over one of them.
    expect((await painted(page)).filter(Boolean).length).toBeGreaterThanOrEqual(3);
  });
}

test("the step dots are layered under the mark, and the one it rests on is hidden", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await open(page, 390);
  await expect(page.locator("#flow[data-active]")).toBeAttached();
  await page.evaluate(() => scrollTo(0, 0));
  await expect(page.locator("#flow li:first-child .node")).toBeHidden();
  const order = await page.evaluate(() => ["#flow .flow-route", "#flow .node", "#flow .flow-art"].map(
    (selector) => Number(getComputedStyle(document.querySelector(selector)!).zIndex) || 0,
  ));
  expect(order).toEqual([-2, -1, 0]);
});

/** The fill behind each dot in app/motion.css: "none" is filled, a zero scale is plain. */
const fills = (page: Page) => page.locator("#flow .node").evaluateAll(
  (nodes) => nodes.map((node) => getComputedStyle(node, "::before").transform),
);
const PLAIN = "matrix(0, 0, 0, 0, 0, 0)";

async function addExtras(page: Page) {
  await page.addStyleTag({ path: "app/motion.css" });
  await page.evaluate(() => { document.documentElement.dataset.motionIdeas = ""; });
}

test("optional motion fills the steps on a phone without moving the dots", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await open(page, 390);
  await expect(page.locator("#flow[data-active]")).toBeAttached();
  await addExtras(page);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.locator("#flow li:last-child[data-current]")).toHaveCount(1);
  await page.evaluate(() => scrollTo(0, document.getElementById("flow")!.getBoundingClientRect().top + scrollY - 90));
  await expect(page.locator("#flow li:last-child[data-current]")).toHaveCount(1);
  await expect.poll(() => fills(page)).toEqual(["none", "none", "none", "none"]); // the current step too
  await expectOnCurve(page);
  // The mark rests on the last step now and covers that dot.
  expect(await painted(page)).toEqual([true, true, true, false]);
});

test("optional motion leaves plain dots with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, 390);
  await addExtras(page);
  expect(await fills(page)).toEqual([PLAIN, PLAIN, PLAIN, PLAIN]);
  expect(await painted(page)).toEqual([false, true, true, true]);
});
