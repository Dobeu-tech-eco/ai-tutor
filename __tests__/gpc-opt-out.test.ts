import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { CookieBanner } from "@/components/CookieBanner";
import { hasGlobalPrivacyControl, shouldAllowOptionalAnalytics } from "@/lib/privacy-signals";

vi.mock("@/hooks/use-cookie-consent", () => ({
  useCookieConsent: () => ({
    consent: { decided: false, analytics: false, marketing: false },
    isDNT: false,
    isGPC: true,
  }),
}));

afterEach(() => vi.unstubAllGlobals());

it.each([
  [true, false],
  [false, true],
  [undefined, true],
  ["1", true],
])("evaluates analytics consent with browser signal %s", (signal, allowed) => {
  vi.stubGlobal("navigator", { globalPrivacyControl: signal });
  expect(hasGlobalPrivacyControl()).toBe(signal === true);
  expect(shouldAllowOptionalAnalytics(true)).toBe(allowed);
  expect(shouldAllowOptionalAnalytics(false)).toBe(false);
});

it("shows the privacy notice on the first-visit banner", () => {
  const html = renderToStaticMarkup(createElement(CookieBanner));
  expect(html).toContain("Your browser’s privacy signal was honored. Optional analytics stay off.");
  expect(html).not.toContain("GPC");
});
