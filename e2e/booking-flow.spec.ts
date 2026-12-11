/**
 * Run with @playwright/test against a local production build on port 3103.
 * Both the booking endpoint and checkout navigation use browser-side mocks.
 */
import { expect, test } from "@playwright/test";

const base = new URL(process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3103");
if (base.protocol !== "http:" || !["127.0.0.1", "localhost", "[::1]"].includes(base.hostname)) {
  throw new Error("Booking browser tests require a local HTTP server.");
}

const bookingUrl = new URL("/api/booking", base);
const details = {
  name: "Example Learner",
  email: "learner+booking@example.com",
  goal: "Draft a reusable workflow for a weekly report.",
  company: "",
};

test.use({ serviceWorkers: "block", reducedMotion: "reduce" });

for (const viewport of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
  test(`booking validates, recovers, and opens checkout at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport);
    const requests: Array<{ method: string; body: unknown }> = [];
    const checkouts: URL[] = [];
    await page.route("**/*", async (route) => {
      const request = route.request();
      const url = new URL(request.url());

      if (url.origin === bookingUrl.origin && url.pathname === bookingUrl.pathname) {
        requests.push({ method: request.method(), body: request.postDataJSON() });
        await route.fulfill({ status: requests.length === 1 ? 502 : 200, json: {} });
        return;
      }
      if (url.origin === "https://buy.stripe.com" && request.isNavigationRequest()) {
        checkouts.push(url);
        await route.fulfill({ contentType: "text/html", body: "<h1>Mock checkout</h1>" });
        return;
      }
      if (url.origin === base.origin) {
        await route.continue();
        return;
      }
      await route.abort();
    });

    const landingUrl = new URL("/#book", base).href;
    await page.goto(landingUrl);
    const banner = page.getByTestId("cookie-banner");
    await banner.getByRole("button", { name: "Decline", exact: true }).click();
    await expect(banner).toBeHidden();

    const form = page.locator("#book-form");
    const name = form.getByRole("textbox", { name: "Your name" });
    const pay = form.getByRole("button", { name: "Continue to payment" });
    await pay.click();
    await expect(name).toBeFocused();
    await expect(form.locator('[aria-invalid="true"]')).toHaveCount(4);
    await expect(form.getByRole("alert")).toHaveCount(4);
    expect(requests).toEqual([]);

    await name.fill(details.name);
    await form.getByRole("textbox", { name: "Email", exact: true }).fill(details.email);
    await form.getByRole("textbox", { name: "What would you like AI to do for you?" }).fill(details.goal);
    await form.getByRole("checkbox").check();
    await expect(form.locator('[aria-invalid="true"]')).toHaveCount(0);

    await pay.click();
    await expect(form.getByRole("alert")).toBeVisible();
    await expect(pay).toBeFocused();
    await expect(pay).toBeEnabled();
    await expect(page).toHaveURL(landingUrl);
    expect(requests).toEqual([{ method: "POST", body: details }]);
    expect(checkouts).toEqual([]);

    await pay.click();
    await expect(page.getByRole("heading", { name: "Mock checkout" })).toBeVisible();
    expect(requests).toEqual([
      { method: "POST", body: details },
      { method: "POST", body: details },
    ]);
    expect(checkouts.map((url) => url.searchParams.get("prefilled_email"))).toEqual([details.email]);
  });
}
