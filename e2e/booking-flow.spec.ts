/**
 * Run with @playwright/test against a local production build on port 3103.
 * Both the booking endpoint and checkout navigation use browser-side mocks.
 */
import { expect, test, type Locator, type Page, type Route } from "@playwright/test";

import { base } from "./local";

const bookingUrl = new URL("/api/booking", base);
const details = {
  name: "Example Learner",
  email: "learner+booking@example.com",
  goal: "Draft a reusable workflow for a weekly report.",
  company: "",
};

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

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
        await route.fulfill(requests.length === 1 ? { status: 502, json: {} } : { json: { ok: true } });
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
    const sent = { method: "POST", body: { ...details, attemptId: expect.stringMatching(UUID) } };
    expect(requests).toEqual([sent]);
    expect(checkouts).toEqual([]);

    await pay.click();
    await expect(page.getByRole("heading", { name: "Mock checkout" })).toBeVisible();
    expect(requests).toEqual([sent, sent]);
    // The retry is the same attempt.
    expect(requests[1]).toEqual(requests[0]);
    expect(checkouts.map((url) => url.searchParams.get("prefilled_email"))).toEqual([details.email]);
  });
}

type Reply = (route: Route, attempt: number) => Promise<void> | void;

/** Open the form, filled in and ready to submit, with the endpoint and checkout mocked. */
async function readyForm(page: Page, reply: Reply, checkout?: Reply) {
  const calls = { requests: 0, checkouts: 0 };
  await page.route("**/*", async (route) => {
    const url = new URL(route.request().url());
    if (url.origin === bookingUrl.origin && url.pathname === bookingUrl.pathname) {
      calls.requests += 1;
      return reply(route, calls.requests);
    }
    if (url.origin === "https://buy.stripe.com") {
      calls.checkouts += 1;
      if (checkout) return checkout(route, calls.checkouts);
      return route.fulfill({ contentType: "text/html", body: "<h1>Mock checkout</h1>" });
    }
    if (url.origin === base.origin) return route.continue();
    return route.abort();
  });

  await page.goto(new URL("/#book", base).href);
  await page.getByTestId("cookie-banner").getByRole("button", { name: "Decline", exact: true }).click();
  const form = page.locator("#book-form");
  await form.locator("#name").fill(details.name);
  await form.locator("#email").fill(details.email);
  await form.locator("#goal").fill(details.goal);
  await form.getByRole("checkbox").check();
  return { form, calls, pay: form.locator("#pay"), alert: form.locator("#form-alert") };
}

async function expectTypedText(form: Locator) {
  await expect(form.locator("#name")).toHaveValue(details.name);
  await expect(form.locator("#email")).toHaveValue(details.email);
  await expect(form.locator("#goal")).toHaveValue(details.goal);
  await expect(form.getByRole("checkbox")).toBeChecked();
}

const accept: Reply = (route) => route.fulfill({ json: { ok: true } });

for (const status of [429, 500, 502, 503]) {
  test(`a ${status} keeps the typed text and allows another try`, async ({ page }) => {
    const { form, calls, pay, alert } = await readyForm(page, (route, attempt) =>
      attempt === 1 ? route.fulfill({ status, json: {} }) : accept(route, attempt));
    await pay.click();
    await expect(alert).toBeVisible();
    await expectTypedText(form);
    expect(calls).toEqual({ requests: 1, checkouts: 0 });
    await pay.click();
    await expect(page.getByRole("heading", { name: "Mock checkout" })).toBeVisible();
    expect(calls).toEqual({ requests: 2, checkouts: 1 });
  });
}

test("a dropped connection keeps the typed text and allows another try", async ({ page }) => {
  const { form, pay, alert } = await readyForm(page, (route, attempt) =>
    attempt === 1 ? route.abort("internetdisconnected") : accept(route, attempt));
  await pay.click();
  await expect(alert).toBeVisible();
  await expectTypedText(form);
  await pay.click();
  await expect(page.getByRole("heading", { name: "Mock checkout" })).toBeVisible();
});

test("a request that never answers times out and can be retried", async ({ page }) => {
  await page.clock.install();
  const { form, calls, pay, alert } = await readyForm(page, (route, attempt) =>
    attempt === 1 ? undefined : accept(route, attempt));
  await pay.click();
  await expect(pay).toHaveAttribute("aria-busy", "true");
  await page.clock.fastForward(19_000);
  await expect(alert).toBeHidden();
  await page.clock.fastForward(2_000);
  await expect(alert).toBeVisible();
  await expect(pay).not.toHaveAttribute("aria-busy");
  await expectTypedText(form);
  await pay.click();
  await expect(page.getByRole("heading", { name: "Mock checkout" })).toBeVisible();
  expect(calls).toEqual({ requests: 2, checkouts: 1 });
});

test("a field the server refuses is marked and focused", async ({ page }) => {
  const { form, calls, pay, alert } = await readyForm(page, (route) =>
    route.fulfill({ status: 400, json: { error: "Invalid request", details: { email: ["invalid"] } } }));
  await pay.click();
  const email = form.locator("#email");
  await expect(email).toHaveAttribute("aria-invalid", "true");
  await expect(email).toBeFocused();
  await expect(form.locator("#email-err")).toBeVisible();
  await expect(form.locator('[aria-invalid="true"]')).toHaveCount(1);
  await expect(alert).toBeHidden();
  await expect(pay).not.toHaveAttribute("aria-busy");
  expect(calls).toEqual({ requests: 1, checkouts: 0 });
});

test("repeated submits send one request", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => { release = resolve; });
  const { form, calls, pay } = await readyForm(page, async (route, attempt) => {
    await held;
    await accept(route, attempt);
  });
  await form.evaluate((el: HTMLFormElement) => { el.requestSubmit(); el.requestSubmit(); });
  await pay.dblclick({ force: true });
  await form.locator("#email").press("Enter");
  await form.locator("#email").press("Enter");
  release();
  await expect(page.getByRole("heading", { name: "Mock checkout" })).toBeVisible();
  expect(calls).toEqual({ requests: 1, checkouts: 1 });
});

// Playwright turns the back-forward cache off, so replay the event a restored page gets.
test("the form works again when the browser restores it from checkout", async ({ page }) => {
  const { form, calls, pay } = await readyForm(page, accept, (route) => route.abort("aborted"));
  await pay.click();
  await expect.poll(() => calls.checkouts).toBe(1);
  await expect(pay).toHaveAttribute("aria-busy", "true");
  await page.evaluate(() => dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
  await expect(pay).not.toHaveAttribute("aria-busy");
  await expectTypedText(form);
  await pay.click();
  await expect.poll(() => calls).toEqual({ requests: 2, checkouts: 2 });
});

test("the form works again when the visitor stops the page from leaving", async ({ page }) => {
  await page.clock.install();
  const { calls, pay, alert } = await readyForm(page, accept, (route) => route.abort("aborted"));
  await pay.click();
  await expect.poll(() => calls.checkouts).toBe(1);
  await expect(pay).toHaveAttribute("aria-busy", "true");
  await page.clock.fastForward(11_000);
  await expect(pay).not.toHaveAttribute("aria-busy");
  await expect(alert).toBeHidden();
  await pay.click();
  await expect.poll(() => calls).toEqual({ requests: 2, checkouts: 2 });
});

test("a late reply cannot open checkout after the page was restored", async ({ page }) => {
  let release = () => {};
  const held = new Promise<void>((resolve) => { release = resolve; });
  const { calls, pay, alert } = await readyForm(page, async (route, attempt) => {
    if (attempt === 1) {
      await held;
      try {
        await accept(route, attempt);
      } catch {
        // The page cancelled this request.
      }
      return;
    }
    await accept(route, attempt);
  });
  await pay.click();
  await expect(pay).toHaveAttribute("aria-busy", "true");
  await page.evaluate(() => dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
  await expect(pay).not.toHaveAttribute("aria-busy");
  release();
  await expect(alert).toBeHidden();
  await pay.click();
  await expect(page.getByRole("heading", { name: "Mock checkout" })).toBeVisible();
  expect(calls).toEqual({ requests: 2, checkouts: 1 });
});

for (const [name, reply] of [
  ["a web page", { status: 200, contentType: "text/html", body: "<p>Hello</p>" }],
  ["an empty reply", { status: 204 }],
  ["no confirmation", { json: { reference: "LWD-1A2B3C4D" } }],
] as const) {
  test(`checkout stays closed when the booking endpoint returns ${name}`, async ({ page }) => {
    const { form, calls, pay, alert } = await readyForm(page, (route) => route.fulfill(reply));
    await pay.click();
    await expect(alert).toBeVisible();
    await expect(pay).not.toHaveAttribute("aria-busy");
    await expectTypedText(form);
    expect(calls).toEqual({ requests: 1, checkouts: 0 });
  });
}

for (const { reply, expected } of [
  { reply: { ok: true, reference: "LWD-1A2B3C4D" }, expected: "LWD-1A2B3C4D" },
  { reply: { ok: true }, expected: null },
  { reply: { ok: true, reference: "not a valid reference" }, expected: null },
]) {
  test(`checkout carries the reference ${expected ?? "only when it is usable"}: ${JSON.stringify(reply)}`, async ({ page }) => {
    const { pay } = await readyForm(page, (route) => route.fulfill({ json: reply }));
    await pay.click();
    await expect(page.getByRole("heading", { name: "Mock checkout" })).toBeVisible();
    const checkout = new URL(page.url());
    expect(Object.fromEntries(checkout.searchParams)).toEqual({
      prefilled_email: details.email,
      ...(expected ? { client_reference_id: expected } : {}),
    });
  });
}

/** Records the id of every booking request. The first one fails. */
function failingFirst(ids: unknown[]): Reply {
  return (route, attempt) => {
    ids.push(route.request().postDataJSON().attemptId);
    return attempt === 1 ? route.fulfill({ status: 502, json: {} }) : accept(route, attempt);
  };
}

for (const [field, value] of [
  ["name", "Another Learner"],
  ["email", "other@example.com"],
  ["goal", "A different goal."],
] as const) {
  test(`changing the ${field} after a failure starts a new attempt`, async ({ page }) => {
    const ids: unknown[] = [];
    const { form, pay, alert } = await readyForm(page, failingFirst(ids));
    await pay.click();
    await expect(alert).toBeVisible();
    await form.locator(`#${field}`).fill(value);
    await pay.click();
    await expect(page.getByRole("heading", { name: "Mock checkout" })).toBeVisible();
    expect(ids).toEqual([expect.stringMatching(UUID), expect.stringMatching(UUID)]);
    expect(ids[1]).not.toBe(ids[0]);
  });
}

test("an attempt keeps its id across a timeout and a return from checkout", async ({ page }) => {
  await page.clock.install();
  const ids: unknown[] = [];
  const { calls, pay, alert } = await readyForm(page, (route, attempt) => {
    ids.push(route.request().postDataJSON().attemptId);
    return attempt === 1 ? undefined : accept(route, attempt);
  }, (route) => route.abort("aborted"));
  await pay.click();
  await expect.poll(() => calls.requests).toBe(1);
  await page.clock.fastForward(21_000);
  await expect(alert).toBeVisible();
  await pay.click();
  await expect.poll(() => calls.checkouts).toBe(1);
  await page.evaluate(() => dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })));
  await pay.click();
  await expect.poll(() => calls.checkouts).toBe(2);
  expect(ids).toEqual([expect.stringMatching(UUID), ids[0], ids[0]]);
});

for (const [name, missing, expected] of [
  ["without randomUUID", ["randomUUID"], expect.stringMatching(UUID)],
  ["without any random source", ["randomUUID", "getRandomValues"], undefined],
] as const) {
  test(`booking still works ${name}`, async ({ page }) => {
    await page.addInitScript((methods) => {
      for (const method of methods) Object.defineProperty(crypto, method, { value: undefined });
    }, missing);
    const ids: unknown[] = [];
    const { pay, alert } = await readyForm(page, failingFirst(ids));
    await pay.click();
    await expect(alert).toBeVisible();
    await pay.click();
    await expect(page.getByRole("heading", { name: "Mock checkout" })).toBeVisible();
    expect(ids).toEqual([expected, ids[0]]);
  });
}

for (const { name, response, wait } of [
  { name: "the reply", response: { json: { retryAfterSec: 241 } }, wait: "about 5 minutes" },
  { name: "the header", response: { headers: { "Retry-After": "42" }, body: "Too many requests" }, wait: "about 1 minute" },
  { name: "neither", response: { json: { retryAfterSec: 999_999 } }, wait: "a few minutes" },
]) {
  test(`a 429 says how long to wait, from ${name}`, async ({ page }) => {
    const { pay, alert } = await readyForm(page, (route) => route.fulfill({ status: 429, ...response }));
    await pay.click();
    await expect(alert).toHaveRole("alert");
    await expect(alert).toContainText(
      `We couldn't send your details. Please wait ${wait}, then try again, or email`,
    );
    await expect(alert.getByRole("link")).toHaveAttribute("href", /^mailto:/);
    await expect(pay).toBeFocused();
    await expect(pay).not.toHaveAttribute("aria-busy");
  });
}

test("a later failure drops the waiting time", async ({ page }) => {
  const { pay, alert } = await readyForm(page, (route, attempt) =>
    route.fulfill(attempt === 1 ? { status: 429, json: { retryAfterSec: 60 } } : { status: 502, json: {} }));
  await pay.click();
  await expect(alert).toContainText("Please wait about 1 minute, then try again, or email");
  await pay.click();
  await expect(alert).toContainText("Please try again, or email");
});
