/**
 * Motion rules that hold for either motion build (GSAP or browser APIs), plus
 * the optional extras in app/motion.css, added by hand so no build flag is needed.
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

/** Scrolls the whole page a screen at a time, sampling running animations. */
async function scrollAndSample(page: Page) {
  return page.evaluate(async () => {
    const keys = new Set<string>();
    let running = 0;
    const frame = () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    const end = document.documentElement.scrollHeight - innerHeight;
    for (let step = 0; step <= 20; step += 1) {
      scrollTo(0, (end * step) / 20);
      await frame();
      for (const animation of document.getAnimations()) {
        if (animation.playState === "running") running += 1;
        for (const keyframe of (animation.effect as KeyframeEffect).getKeyframes()) {
          Object.keys(keyframe).forEach((key) => keys.add(key));
        }
      }
    }
    ["offset", "computedOffset", "easing", "composite"].forEach((key) => keys.delete(key));
    return { keys: [...keys].sort(), running };
  });
}

/** Records every property that scripts write into a style attribute on the landing. */
async function recordStyleWrites(page: Page) {
  await page.addInitScript(() => {
    const written = new Set<string>();
    Object.assign(window, { written });
    new MutationObserver((records) => {
      for (const record of records) {
        const element = record.target as HTMLElement;
        if (!element.closest?.(".lp")) continue;
        Array.from(element.style).forEach((property) => written.add(property));
      }
    }).observe(document, { subtree: true, attributes: true, attributeFilter: ["style"] });
  });
}

const written = (page: Page) => page.evaluate(() => [...(window as unknown as { written: Set<string> }).written]);

for (const width of [390, 1440]) {
  test(`scroll motion writes only transform and opacity at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await recordStyleWrites(page);
    await page.goto(base.href);
    await expect(page.locator("#flow[data-active]")).toBeAttached();
    const { keys } = await scrollAndSample(page);
    expect(keys.filter((key) => !["transform", "opacity"].includes(key))).toEqual([]);
    // --station-position is set once per layout to place the header stations.
    const allowed = ["transform", "opacity", "translate", "rotate", "scale", "--station-position"];
    expect((await written(page)).filter((property) => !allowed.includes(property))).toEqual([]);
    await expect(page.locator(".header-station[data-passed]")).toHaveCount(4);
    await expect(page.locator(".header-route-fill")).toHaveAttribute("style", /scale/);
  });

  test(`reduced motion runs no animation at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await recordStyleWrites(page);
    await page.goto(base.href, { referer: "https://dobeu.net/" });
    await page.waitForLoadState("networkidle");
    expect((await scrollAndSample(page)).running).toBe(0);
    expect(await written(page)).toEqual([]);
    await expect(page.locator("#flow[data-active]")).toHaveCount(0);
  });
}

/**
 * Position and size of the landing's blocks on the page, ignoring transforms.
 * Not offsetTop: a block that is still sliding in becomes the offset parent of its
 * children, which drops its border and rounds again, so still text seems to move.
 */
const layout = (page: Page) => page.evaluate(() => {
  const boxes = Array.from(document.querySelectorAll<HTMLElement>(".lp :is(h1, h2, h3, p, li, dl, form)"), (element) => {
    const box = element.getBoundingClientRect();
    let top = box.top + scrollY;
    let left = box.left + scrollX;
    for (let node: HTMLElement | null = element; node; node = node.parentElement) {
      const { transform } = getComputedStyle(node);
      if (transform === "none") continue;
      const { m41, m42 } = new DOMMatrixReadOnly(transform);
      left -= m41;
      top -= m42;
    }
    return [top, left, element.offsetWidth, element.offsetHeight];
  });
  return [document.documentElement.scrollHeight, document.documentElement.scrollWidth, ...boxes.flat()];
});

/** Allow one pixel for subpixel layout. */
function expectSameLayout(after: number[], before: number[]) {
  expect(after).toHaveLength(before.length);
  expect(after.filter((value, index) => Math.abs(value - before[index]!) > 1)).toEqual([]);
}

async function addExtras(page: Page) {
  await page.addStyleTag({ path: "app/motion.css" });
  await page.evaluate(() => { document.documentElement.dataset.motionIdeas = ""; });
}

const railAndLine = (page: Page) => page.evaluate(() => ["#session .steps", "#session .goal"].map(
  (selector) => getComputedStyle(document.querySelector(selector)!, "::after").transform,
));

for (const width of [320, 390, 1440]) {
  test(`optional motion moves nothing else at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto(base.href);
    await expect(page.locator("#flow[data-active]")).toBeAttached();
    await page.evaluate(() => document.fonts.ready);
    const before = await layout(page);
    await addExtras(page);
    expectSameLayout(await layout(page), before);
    const { keys } = await scrollAndSample(page);
    expect(keys.filter((key) => !["transform", "opacity"].includes(key))).toEqual([]);
    // Sticky headings settle on the frame after the jump.
    await page.evaluate(() => new Promise<void>((done) => {
      scrollTo(0, 0);
      requestAnimationFrame(() => requestAnimationFrame(() => done()));
    }));
    expectSameLayout(await layout(page), before);
  });
}

test("optional motion is finished and still with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(base.href);
  await addExtras(page);
  expect((await scrollAndSample(page)).running).toBe(0);
  await page.evaluate(() => scrollTo(0, 0));
  expect(await railAndLine(page)).toEqual(["none", "none"]);
});
