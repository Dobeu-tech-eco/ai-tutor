import { expect, test } from "@playwright/test";

import { base } from "./local";

test.use({ serviceWorkers: "block" });

// Same-origin pages only: no booking endpoint, no live checkout.
test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin === base.origin && !url.pathname.startsWith("/api/")) return route.continue();
    return route.abort();
  });
});

/** Page area left on a first visit while the phone browser shows its own bars. */
const screens = [
  { name: "iPhone SE", width: 375, height: 553 },
  { name: "iPhone 13 mini", width: 375, height: 629 },
  { name: "360 × 640 Android", width: 360, height: 560 },
  { name: "a 350px wide phone", width: 350, height: 560 },
  { name: "iPhone 15", width: 393, height: 659 },
];

for (const { name, width, height } of screens) {
  test(`the cookie bar leaves Book a session in view on ${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto(new URL("/", base).href);
    const banner = page.getByTestId("cookie-banner");
    await expect(banner).toBeVisible();
    await page.evaluate(() => document.fonts.ready);
    const book = page.locator(".hero-stick").getByRole("link", { name: "Book a session" });
    const gap = () => book.evaluate((el) => {
      const bar = document.querySelector('[data-testid="cookie-banner"]')!;
      return bar.getBoundingClientRect().top - el.getBoundingClientRect().bottom;
    });
    await expect.poll(gap).toBeGreaterThanOrEqual(8);
    expect(await banner.evaluate((el) => el.scrollHeight - el.clientHeight)).toBe(0);
  });
}
