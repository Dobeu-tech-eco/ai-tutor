import { expect, test } from "@playwright/test";
import { source } from "axe-core";

import { base } from "./local";

declare global {
  interface Window {
    axe: typeof import("axe-core");
  }
}

test.use({ reducedMotion: "reduce", colorScheme: "dark" });

for (const width of [320, 768, 1440]) {
  for (const path of ["/", "/request-received", "/missing-tutorial"]) {
    test(`${path} appearance, keyboard and accessibility at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      const response = await page.goto(new URL(path, base).href);
      expect(response?.status()).toBe(path.startsWith("/missing") ? 404 : 200);
      await page.addScriptTag({ content: source });
      const html = page.locator("html");
      const picker = page.getByLabel("Appearance");
      await expect(html).toHaveAttribute("data-mode", "dark");
      await expect(page.getByRole("button", { name: "Cookie preferences" })).toBeAttached();
      const check = async () => {
        await page.evaluate(() => document.fonts.ready);
        expect(await html.evaluate(el => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(0);
        const issues = await page.evaluate(async () => {
          const { violations } = await window.axe.run(document, {
            runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"] },
          });
          return violations.map(v => [v.id, v.nodes.map(n => n.target)]);
        });
        expect(issues).toEqual([]);
      };
      await check();
      await page.emulateMedia({ colorScheme: "light" });
      await expect(html).toHaveAttribute("data-mode", "light");
      await check();
      await picker.selectOption("dark");
      await expect(html).toHaveAttribute("data-mode", "dark");
      await page.reload();
      await expect(picker).toHaveValue("dark");
      await picker.selectOption("light");
      await page.emulateMedia({ colorScheme: "dark" });
      await expect(html).toHaveAttribute("data-mode", "light");
      await picker.selectOption("system");
      await expect(html).toHaveAttribute("data-mode", "dark");

      const manage = page.getByRole("button", { name: "Manage", exact: true });
      await manage.focus();
      await page.keyboard.press("Enter");
      const dialog = page.locator("dialog");
      await expect(dialog.getByText("Close", { exact: true })).toBeFocused();
      if (width === 320 && path === "/") {
        await page.addScriptTag({ content: source });
        await check();
        expect(await dialog.evaluate(el => el.scrollWidth - el.clientWidth)).toBe(0);
      }
      await page.keyboard.press("Escape");
      await expect(manage).toBeFocused();
      await page.getByRole("button", { name: "Decline", exact: true }).click();
      const reopen = page.getByRole("button", { name: "Cookie preferences" });
      await reopen.click();
      await expect(dialog.getByRole("checkbox", { name: "Analytics" })).not.toBeChecked();
      await dialog.getByText("Save preferences").click();
      await expect(reopen).toBeFocused();
    });
  }
}

test("preferences can reopen before a queued close event fires", async ({ page }) => {
  await page.goto(base.href);
  const manage = page.getByRole("button", { name: "Manage", exact: true });
  await manage.press("Enter");
  const dialog = page.locator("dialog[open]");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("checkbox", { name: "Analytics" }).check();

  // Close and reopen in one browser task, then wait for the first close event.
  await manage.evaluate(async opener => {
    if (!(opener instanceof HTMLButtonElement)) throw new Error("Expected a Manage button");
    const panel = document.querySelector<HTMLDialogElement>("dialog[open]")!;
    const closed = new Promise<void>(resolve => {
      panel.addEventListener("close", () => resolve(), { once: true });
    });
    panel.querySelector<HTMLButtonElement>(".cookie-close")!.click();
    opener.click();
    await closed;
  });

  await expect(dialog.getByRole("button", { name: "Close" })).toBeFocused();
  await expect(dialog.getByRole("checkbox", { name: "Analytics" })).not.toBeChecked();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(page.getByTestId("cookie-banner")).toBeVisible();
});

for (const action of ["Save preferences", "Decline all", "Accept all"]) {
  test(`Manage → ${action} leaves keyboard focus on main`, async ({ page }) => {
    await page.goto(base.href);
    await expect(page.getByRole("button", { name: "Cookie preferences" })).toBeAttached();
    await page.getByRole("button", { name: "Manage", exact: true }).press("Enter");
    await page.locator("dialog[open]").getByRole("button", { name: action }).press("Enter");
    await expect(page.getByTestId("cookie-banner")).toHaveCount(0);
    await expect(page.locator("main")).toBeFocused();
  });
}

test("a footer opener keeps focus even when saving removes the banner", async ({ page }) => {
  await page.goto(new URL("/request-received", base).href);
  const opener = page.getByRole("button", { name: "Cookie preferences" });
  await expect(page.getByTestId("cookie-banner")).toBeVisible();
  await opener.press("Enter");
  await page.locator("dialog[open]").getByRole("button", { name: "Save preferences" }).press("Enter");
  await expect(page.getByTestId("cookie-banner")).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("honors GPC without hydration errors and remembers a declined choice", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", err => errors.push(err.message));
  await page.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { value: true }));
  await page.goto(base.href);
  await expect(page.getByTestId("cookie-banner")).toContainText("privacy signal was honored");
  await page.getByRole("button", { name: "Manage", exact: true }).click();
  await expect(page.getByRole("checkbox", { name: "Analytics" })).toBeDisabled();
  await page.getByRole("button", { name: "Decline all" }).click();
  await page.reload();
  await expect(page.getByRole("button", { name: "Cookie preferences" })).toBeAttached();
  await expect(page.getByTestId("cookie-banner")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("system follows the device even with storage disabled", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("Unavailable"); } });
  });
  await page.goto(base.href);
  await expect(page.locator("html")).toHaveAttribute("data-mode", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-mode", "light");
});

test("only the public landing is canonical and the studio booking link resolves", async ({ page }) => {
  await page.goto(new URL("/book?theme=dark", base).href);
  await expect(page).toHaveURL(new URL("/?theme=dark#book", base).href);
  await expect(page.locator("link[rel=canonical]")).toHaveJSProperty("href", "https://tutor.dobeu.net/");
  await expect(page.locator("header .studio-link")).toHaveAttribute("href", "https://dobeu.net/");
  await page.goto(new URL("/request-received", base).href);
  await expect(page.locator("link[rel=canonical]")).toHaveCount(0);
  await expect(page.locator("meta[name=robots]")).toHaveAttribute("content", /noindex/);
});

for (const width of [390, 1440]) {
  test(`the open notice leaves payment and footer controls reachable at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(new URL("/#book", base).href);
    await expect(page.getByRole("button", { name: "Cookie preferences" })).toBeAttached();
    await page.evaluate(() => document.fonts.ready);
    const banner = page.getByTestId("cookie-banner");
    await expect(banner).toBeVisible();
    if (width === 390) {
      expect(await banner.evaluate(el => el.getBoundingClientRect().height)).toBeLessThanOrEqual(72);
    }
    for (const target of [page.locator("#pay"), page.locator("footer nav a").last()]) {
      await target.evaluate(el => el.scrollIntoView({ block: "end", behavior: "instant" }));
      await expect.poll(() => target.evaluate(el => {
        const notice = document.querySelector('[data-testid="cookie-banner"]')!;
        const rect = el.getBoundingClientRect();
        return rect.top >= 0 && rect.bottom <= notice.getBoundingClientRect().top;
      })).toBe(true);
    }
    await banner.getByRole("button", { name: "Decline", exact: true }).click();
    await expect(banner).toHaveCount(0);
    await expect(page.locator("html")).toHaveCSS("scroll-padding-bottom", "0px");
    await page.reload();
    await expect(page.getByRole("button", { name: "Cookie preferences" })).toBeAttached();
    await expect(banner).toHaveCount(0);
  });
}

test("Do Not Track overrides stored opt-in on a return visit", async ({ page, context }) => {
  await context.addCookies([{
    name: "dobeu_cookie_consent",
    value: encodeURIComponent(JSON.stringify({ analytics: true, marketing: true })),
    url: base.href,
  }]);
  await page.addInitScript(() => Object.defineProperty(navigator, "doNotTrack", { value: "1" }));
  await page.goto(base.href);
  await expect(page.locator("html")).toHaveCSS("scroll-padding-bottom", "0px");
  await expect(page.getByTestId("cookie-banner")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Cookie preferences" })).toHaveCount(0);
  await expect(page.getByLabel("Appearance")).toBeVisible();
});

test("stored preferences require booleans and update without a reload", async ({ page, context }) => {
  await context.addCookies([{
    name: "dobeu_cookie_consent",
    value: encodeURIComponent(JSON.stringify({ analytics: "false", marketing: 1 })),
    url: base.href,
  }]);
  await page.goto(base.href);
  const open = page.getByRole("button", { name: "Cookie preferences" });
  const analytics = page.getByRole("checkbox", { name: "Analytics" });
  const marketing = page.getByRole("checkbox", { name: "Marketing communications" });
  await open.click();
  await expect(analytics).not.toBeChecked();
  await expect(marketing).not.toBeChecked();
  await marketing.check();
  await page.getByRole("button", { name: "Save preferences" }).click();
  await open.click();
  await expect(analytics).not.toBeChecked();
  await expect(marketing).toBeChecked();
  await page.getByRole("button", { name: "Decline all" }).click();
  await page.reload();
  await open.click();
  await expect(marketing).not.toBeChecked();
});

test("Try again recovers from a one-time header error", async ({ page }) => {
  await page.addInitScript(() => {
    const observe = ResizeObserver.prototype.observe;
    ResizeObserver.prototype.observe = function (target, options) {
      if (target.matches("header.site-head")) {
        ResizeObserver.prototype.observe = observe;
        throw new Error("Simulated header measurement failure");
      }
      return observe.call(this, target, options);
    };
  });
  await page.goto(base.href);
  await expect(page.getByRole("heading", { name: "We hit a snag." })).toBeVisible();
  await page.getByRole("button", { name: "Try again" }).click();
  await expect(page.locator("#book-form")).toBeVisible();
  await expect(page.getByRole("button", { name: "Try again" })).toHaveCount(0);
});

test("the server page avoids a returning visitor banner flash and a sticky short header", async ({ page, context }) => {
  await context.addCookies([{
    name: "dobeu_cookie_consent",
    value: encodeURIComponent(JSON.stringify({ analytics: false, marketing: false })),
    url: base.href,
  }]);
  await page.setViewportSize({ width: 780, height: 320 });
  let resume!: () => void;
  const hold = new Promise<void>(resolve => { resume = resolve; });
  await page.route("**/*", async route => {
    if (route.request().resourceType() === "script") await hold;
    await route.continue();
  });
  const banner = page.getByTestId("cookie-banner");
  const header = page.locator(".site-head");
  try {
    await page.goto(base.href, { waitUntil: "commit" });
    await expect(banner).toBeAttached();
    await expect(banner).toBeHidden();
    await expect(header).toHaveCSS("position", "relative");
  } finally {
    resume();
  }
  await expect(page.getByRole("button", { name: "Cookie preferences" })).toBeVisible();
  await expect(banner).toHaveCount(0);
  await expect(header).toHaveCSS("position", "relative");
  const track = page.locator(".header-route");
  const trackBottom = await track.evaluate(el => el.getBoundingClientRect().bottom);
  expect(trackBottom).toBeCloseTo(await header.evaluate(el => el.getBoundingClientRect().bottom), 0);
  await page.setViewportSize({ width: 780, height: 820 });
  await expect(header).toHaveCSS("position", "sticky");
});
