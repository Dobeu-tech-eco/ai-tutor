/** Checks axe does not make: focus rings, touch areas, descriptions, page fill. */
import { expect, test, type Locator, type Page } from "@playwright/test";

import { base } from "./local";

test.use({ serviceWorkers: "block", reducedMotion: "reduce" });

test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin === base.origin && !url.pathname.startsWith("/api/")) return route.continue();
    return route.abort();
  });
});

async function open(page: Page, path: string) {
  await page.goto(new URL(path, base).href);
  await expect(page.getByRole("button", { name: "Cookie preferences" })).toBeAttached();
  await page.evaluate(() => document.fonts.ready);
}

/** Tab until the control has keyboard focus, then require a solid, opaque outline. */
async function expectFocusRing(page: Page, control: Locator) {
  for (let i = 0; i < 40; i++) {
    if (await control.evaluate((el) => el === document.activeElement)) break;
    await page.keyboard.press("Tab");
  }
  await expect(control).toBeFocused();
  const ring = await control.evaluate((el) => {
    const style = getComputedStyle(el);
    return { style: style.outlineStyle, width: parseFloat(style.outlineWidth), color: style.outlineColor };
  });
  expect(ring.style).toBe("solid");
  expect(ring.width).toBeGreaterThanOrEqual(2);
  expect(ring.color).toMatch(/^rgb\(/);
}

for (const scheme of ["light", "dark"] as const) {
  test(`cookie buttons show keyboard focus on the landing (${scheme})`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await open(page, "/");
    const banner = page.getByTestId("cookie-banner");
    for (const name of ["Decline", "Accept all"]) {
      await expectFocusRing(page, banner.getByRole("button", { name, exact: true }));
    }
    await banner.getByRole("button", { name: "Manage", exact: true }).press("Enter");
    const dialog = page.locator("dialog[open]");
    for (const name of ["Save preferences", "Accept all", "Decline all"]) {
      await expectFocusRing(page, dialog.getByRole("button", { name }));
    }
  });
}

test("404 buttons show keyboard focus", async ({ page }) => {
  await open(page, "/missing-tutorial");
  for (const name of ["Back to home", "Book a session"]) {
    await expectFocusRing(page, page.getByRole("main").getByRole("link", { name }));
  }
});

for (const width of [320, 360, 375, 390, 639]) {
  test(`Manage's touch area covers no other cookie control at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    await open(page, "/");
    const stolen = await page.getByTestId("cookie-banner").evaluate((banner) => {
      const manage = banner.querySelector(".cookie-text-btn")!;
      let count = 0;
      for (const other of banner.querySelectorAll("a, button")) {
        if (other === manage) continue;
        const box = other.getBoundingClientRect();
        for (let x = box.left + 0.5; x < box.right; x += 1) {
          for (let y = box.top + 0.5; y < box.bottom; y += 1) {
            if (document.elementFromPoint(x, y) === manage) count++;
          }
        }
      }
      return count;
    });
    expect(stolen).toBe(0);
  });
}

test("field errors are described without the decorative mark", async ({ page }) => {
  await open(page, "/#book");
  await page.locator("#pay").click();
  await expect(page.locator("#name")).toHaveAccessibleDescription("Enter your name.");
  await expect(page.locator("#goal")).toHaveAccessibleDescription("Tell us what you'd like AI to do for you.");
});

for (const path of ["/missing-tutorial", "/request-received"]) {
  test(`${path} footer reaches the bottom of a tall window`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 1400 });
    await open(page, path);
    await page.getByTestId("cookie-banner").getByRole("button", { name: "Decline", exact: true }).click();
    await expect(page.locator("html")).toHaveCSS("scroll-padding-bottom", "0px");
    const gap = await page.locator("footer").evaluate((el) => innerHeight - el.getBoundingClientRect().bottom);
    expect(Math.abs(gap)).toBeLessThanOrEqual(1);
    const main = await page.locator("main").boundingBox();
    expect(main!.width).toBe(640);
  });
}
