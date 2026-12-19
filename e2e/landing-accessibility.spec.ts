/**
 * Run with @playwright/test and Chromium against an already-running local build.
 * Set PLAYWRIGHT_BASE_URL if the build is served on a port other than 3103.
 */
import { expect, test } from "@playwright/test";

import { base } from "./local";

test.use({ serviceWorkers: "block" });

test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) => {
    if (new URL(route.request().url()).origin === base.origin) return route.continue();
    return route.abort();
  });
});

for (const { width, rootSize } of [
  { width: 320, rootSize: 16 },
  { width: 390, rootSize: 32 },
]) {
  test(`landing reflows at ${width}px with a ${rootSize}px root`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(base.href);
    await page.addStyleTag({ content: `html { font-size: ${rootSize}px !important; }` });
    await page.evaluate(() => document.fonts.ready);

    const main = page.getByRole("main");
    const steps = main.getByRole("figure").getByRole("listitem");
    await expect(steps).toHaveCount(4);
    for (const step of await steps.all()) {
      await expect(step).toBeVisible();
    }
    const horizontalOverflow = await page.evaluate(() => {
      const root = document.documentElement;
      return root.scrollWidth - root.clientWidth;
    });
    expect(horizontalOverflow).toBeLessThanOrEqual(0);

    const skipLink = page.getByRole("link", { name: "Skip to main content" });
    await expect(skipLink).not.toBeInViewport();
    await page.keyboard.press("Tab");
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toBeInViewport({ ratio: 1 });
    await page.keyboard.press("Enter");
    await expect(main).toBeFocused();
  });
}

test("changing reduced motion mid-visit restores the static workflow", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(base.href);

  const flow = page.locator("#flow");
  const mark = flow.locator(".flow-mark");
  await expect(flow.locator("[data-current]")).toHaveCount(1);
  await expect(mark).toHaveAttribute("style", /transform:/);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(flow.locator("[data-current]")).toHaveCount(0);
  await expect(mark).not.toHaveAttribute("style", /transform:/);
  await expect(mark).toBeVisible();
  await expect(page.locator(".hero-stick")).toHaveCSS("position", "static");

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect(flow.locator("[data-current]")).toHaveCount(1);
});

test("the workflow clears the next section in short landscape windows", async ({ page }) => {
  await page.setViewportSize({ width: 1024, height: 320 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(base.href);
  await page.evaluate(() => document.fonts.ready);
  const hero = await page.locator(".hero-stick").boundingBox();
  const next = await page.locator("#session").boundingBox();
  expect(hero!.y + hero!.height).toBeLessThanOrEqual(next!.y + 1);
});
