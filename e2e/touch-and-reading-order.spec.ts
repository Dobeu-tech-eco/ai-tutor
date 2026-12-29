/** What a touch or screen reader visitor gets that a mouse check does not show. */
import { devices, expect, test, type Page } from "@playwright/test";

import { base } from "./local";

const { viewport, hasTouch, isMobile } = devices["iPhone 15"];
test.use({ viewport, hasTouch, serviceWorkers: "block" });
// Firefox has no mobile mode.
if (process.env.PLAYWRIGHT_BROWSER !== "firefox") test.use({ isMobile });

// Same-origin pages only: no booking endpoint, no live checkout.
test.beforeEach(async ({ page }) => {
  await page.route("**/*", (route) => {
    const url = new URL(route.request().url());
    if (url.origin === base.origin && !url.pathname.startsWith("/api/")) return route.continue();
    return route.abort();
  });
});

async function open(page: Page, path: string) {
  await page.goto(new URL(path, base).href);
  await expect(page.getByTestId("cookie-banner")).toBeVisible();
}

/** Safari does not focus a button or link that is tapped. Do the same in Chromium. */
async function tapWithoutFocus(page: Page) {
  await page.evaluate(() => document.addEventListener("mousedown", (e) => e.preventDefault(), true));
}

for (const steps of [["Decline"], ["Accept all"], ["Manage", "Decline all"], ["Manage", "Save preferences"]]) {
  test(`tapping ${steps.join(" then ")} moves focus to the page content`, async ({ page }) => {
    await open(page, "/");
    await tapWithoutFocus(page);
    for (const name of steps) await page.getByRole("button", { name, exact: true }).first().tap();
    await expect(page.getByTestId("cookie-banner")).toHaveCount(0);
    await expect(page.locator("main")).toBeFocused();
    await expect(page.locator("main")).toHaveCSS("outline-style", "none");
  });
}

test("changing cookie choices from the footer does not jump to the top", async ({ page }) => {
  await open(page, "/");
  await tapWithoutFocus(page);
  await page.getByRole("button", { name: "Cookie preferences" }).tap();
  await page.locator("dialog[open]").getByRole("button", { name: "Save preferences" }).tap();
  await expect(page.getByTestId("cookie-banner")).toHaveCount(0);
  await expect(page.locator("main")).not.toBeFocused();
});

test("the booking section takes focus without a box around it", async ({ page }) => {
  await open(page, "/#book");
  const book = page.locator("#book");
  await expect(book).toBeFocused();
  await expect(book).toHaveCSS("outline-style", "none");

  await open(page, "/");
  await tapWithoutFocus(page);
  await page.locator(".hero-stick").getByRole("link", { name: "Book a session" }).tap();
  await expect(book).toBeFocused();
  await expect(book).toHaveCSS("outline-style", "none");
});

for (const path of ["/", "/request-received", "/missing-tutorial"]) {
  test(`${path} reads the skip link, then the cookie notice, then the page`, async ({ page }) => {
    await open(page, path);
    const order = await page.evaluate(() =>
      [...document.querySelectorAll('a[href="#main"], [data-testid="cookie-banner"], header, main, footer')].map(
        (el) => el.getAttribute("data-testid") ?? el.tagName.toLowerCase(),
      ),
    );
    expect(order).toEqual(["a", "cookie-banner", "header", "main", "footer"]);
    await expect(page.getByRole("region", { name: "Cookie notice", exact: true })).toBeVisible();
  });
}

test("no booking field is marked wrong before the form is sent", async ({ page }) => {
  await open(page, "/#book");
  for (const id of ["name", "email", "goal", "agree"]) {
    await expect(page.locator(`#${id}`)).toHaveAttribute("aria-invalid", "false");
  }
});

for (const width of [320, 390, 768]) {
  test(`the headline lines up with the text below it at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    await open(page, "/");
    const [h1, lede] = await page.evaluate(() =>
      [".hero-stick h1", ".hero-stick .lede"].map((s) => document.querySelector(s)!.getBoundingClientRect().left),
    );
    expect(h1).toBeCloseTo(lede, 0);
  });
}
