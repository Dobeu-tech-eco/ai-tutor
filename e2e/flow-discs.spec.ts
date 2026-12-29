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

/** Middle disc centre: distance to the curve, and how far down the curve it is (0 to 1). */
const middleDisc = (page: Page) => page.evaluate(() => {
  const box = document.querySelectorAll(".flow-discs circle")[1]!.getBoundingClientRect();
  const x = box.left + box.width / 2;
  const y = box.top + box.height / 2;
  const points = Array.from(document.querySelectorAll<SVGPathElement>(".flow-route path")).flatMap((path) => {
    const toScreen = path.getScreenCTM()!;
    const length = path.getTotalLength();
    return Array.from({ length: 401 }, (_, i) => path.getPointAtLength((length * i) / 400).matrixTransform(toScreen));
  });
  const top = points[0]!.y;
  const bottom = points.at(-1)!.y;
  return {
    distance: Math.min(...points.map((point) => Math.hypot(point.x - x, point.y - y))),
    along: (y - top) / (bottom - top),
  };
});

for (const width of [390, 1440]) {
  test(`the hero discs travel along the curve at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(base.href);
    await expect(page.locator("#flow[data-active]")).toBeAttached();

    const seen: number[] = [];
    for (const step of [1, 2, 3]) {
      // Bring each step to the middle of its scroll range, then let the scrub settle.
      await page.evaluate((index) => {
        const hero = document.getElementById("hero")!;
        const flow = document.getElementById("flow")!;
        const desktop = matchMedia("(min-width: 960px)").matches;
        const topOf = (element: Element) => element.getBoundingClientRect().top + scrollY;
        const start = desktop ? topOf(hero) : topOf(flow) - innerHeight * 0.82;
        const end = desktop
          ? topOf(hero) + hero.offsetHeight - innerHeight
          : topOf(flow) + flow.offsetHeight - innerHeight * 0.7;
        scrollTo(0, start + (end - start) * (index / 4));
      }, step);
      await expect.poll(async () => (await middleDisc(page)).distance).toBeLessThan(1.5);
      let last = -1;
      await expect.poll(async () => {
        const { along } = await middleDisc(page);
        const still = Math.abs(along - last) < 0.001;
        last = along;
        return still;
      }, { intervals: [100] }).toBe(true);
      seen.push(last);
    }
    // It really travels: down the curve at every stop, across most of its height.
    expect(seen[1]!).toBeGreaterThan(seen[0]!);
    expect(seen[2]!).toBeGreaterThan(seen[1]!);
    expect(seen[2]! - seen[0]!).toBeGreaterThan(0.3);
  });
}
