import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import BookingForm from "@/components/BookingForm";
import { connectSrc, posthogConnectSource } from "../lib/csp-connect.mjs";
import {
  isTestModePaymentLink,
  sessionPaymentLink,
  DEFAULT_SESSION_PAYMENT_LINK,
} from "@/lib/payment-link";
import { posthogClientConfig, POSTHOG_EVENTS, POSTHOG_INIT } from "@/lib/posthog";
import { bookRedirectPath, PRIVACY_REDIRECT, TERMS_REDIRECT } from "@/lib/redirects";
import {
  CHECKBOX_SENTENCE,
  PRICE_LINE,
  SESSION_TERMS_URL,
  SHOW_SESSION_PRICE,
  sessionFeeCopy,
} from "@/lib/session-price";

function source(path: string) {
  return readFileSync(resolve(__dirname, "..", path), "utf8");
}

function stripTags(html: string) {
  let text = html;
  let prev: string;
  do {
    prev = text;
    text = text.replace(/<[^>]+>/g, "");
  } while (text !== prev);
  return text;
}

describe("/book, /privacy, and /terms redirects", () => {
  it("sends /book to /#book and keeps the query string", () => {
    expect(bookRedirectPath("https://tutor.dobeu.net/book")).toBe("/#book");
    expect(bookRedirectPath("https://tutor.dobeu.net/book?state=focus&price=1")).toBe(
      "/?state=focus&price=1#book",
    );
    expect(source("app/book/route.ts")).toContain("status: 307");
  });

  it("301s /privacy and /terms off this host", () => {
    expect(PRIVACY_REDIRECT).toBe("https://dobeu.net/privacy");
    expect(TERMS_REDIRECT).toBe("https://dobeu.net/session-terms");
    expect(source("app/privacy/route.ts")).toContain("status: 301");
    expect(source("app/terms/route.ts")).toContain("status: 301");
    expect(source("app/terms/route.ts")).not.toContain("Learn with Dobeu Session Terms");
  });
});

describe("price flag copy", () => {
  it("shows the approved fee copy and the exact price line", () => {
    expect(SHOW_SESSION_PRICE).toBe(true);
    expect(sessionFeeCopy("success")).toBe(
      "We'll reach out within 2 business days to set your session time. If we can't find a time within 30 days, you'll get a full refund. The session is $249, charged when you book.",
    );
    expect(PRICE_LINE).toBe("$249 · one session · 60 minutes");
    const form = source("components/BookingForm.tsx");
    expect(form).toContain("PRICE_LINE");
    expect(SESSION_TERMS_URL).toBe("https://dobeu.net/session-terms");
    expect(form).toContain("SESSION_TERMS_URL");
    expect(form).not.toContain("https://dobeu.net/terms");
    expect(CHECKBOX_SENTENCE).toBe(
      "I agree to the Learn with Dobeu Session Terms. I get a full refund if I cancel 24 or more hours before my session, one free reschedule, and a full refund if Dobeu cancels.",
    );
    expect(form).toContain("CHECKBOX_BEFORE_TERMS");
    expect(form).toContain("CHECKBOX_TERMS_LABEL");
    expect(form).toContain("CHECKBOX_AFTER_TERMS");
    expect(form).not.toContain('href="/terms"');
    expect(form).not.toContain("https://dobeu.net/terms");
  });

  it.each(["hero", "book", "success"] as const)("describes pay-at-booking terms in the %s copy", (slot) => {
    const copy = sessionFeeCopy(slot);
    expect(copy).toContain("$249, charged when you book");
    expect(copy).toContain("within 2 business days");
    expect(copy).not.toMatch(/within a day|no payment is taken|confirmation[- ]email|email[- ]confirmation|check your inbox/i);
  });

  it("keeps $249 out of the title, Open Graph, and sitemap", () => {
    for (const file of ["app/layout.tsx", "app/sitemap.ts", "app/robots.ts"]) {
      expect(source(file)).not.toContain("$249");
      expect(source(file)).not.toContain("dobeu.tech");
    }
  });
});

describe("payment link", () => {
  it("uses the public preview link and prefers a test-mode link from env", () => {
    expect(sessionPaymentLink(undefined)).toBe(DEFAULT_SESSION_PAYMENT_LINK);
    expect(sessionPaymentLink("")).toBe(DEFAULT_SESSION_PAYMENT_LINK);
    const testLink = "https://buy.stripe.com/test_a1b2c3";
    expect(isTestModePaymentLink(testLink)).toBe(true);
    expect(sessionPaymentLink(testLink)).toBe(testLink);
    expect(sessionPaymentLink("sk_live_secret")).toBe(DEFAULT_SESSION_PAYMENT_LINK);
  });

  it("keeps the booking navigation on the live Payment Link with the provided email", () => {
    const destination = new URL(sessionPaymentLink(undefined));
    destination.searchParams.set("prefilled_email", "preview@example.com");
    expect(destination.host).toBe("buy.stripe.com");
    expect(destination.pathname).toBe("/cNi14ncYa8LT5aya147bW02");
    expect(destination.searchParams.get("prefilled_email")).toBe("preview@example.com");
    expect(source("components/BookingForm.tsx")).toContain('searchParams.set("prefilled_email"');
  });
});

describe("PostHog stays off without a public phc_ key", () => {
  it("does nothing when env is unset", () => {
    expect(posthogClientConfig({})).toBeNull();
    expect(posthogClientConfig({ key: "phc_abc", host: "" })).toBeNull();
    expect(posthogClientConfig({ key: "", host: "https://us.i.posthog.com" })).toBeNull();
  });

  it("refuses a phx_ key and any key that is not phc_", () => {
    expect(posthogClientConfig({ key: "phx_secret", host: "https://us.i.posthog.com" })).toBeNull();
    expect(posthogClientConfig({ key: "phc_public", host: "https://us.i.posthog.com" })).toEqual({
      key: "phc_public",
      host: "https://us.i.posthog.com",
      mask_all_inputs: true,
      disable_session_recording: true,
    });
    expect(POSTHOG_INIT).toEqual({ mask_all_inputs: true, disable_session_recording: true });
  });

  it("does not import the SDK unless config and consent allow it", () => {
    const analytics = source("components/Analytics.tsx");
    expect(analytics).not.toMatch(/^import posthog/m);
    expect(analytics).toContain('import("posthog-js")');
    expect(analytics).toContain("consent.analytics");
    expect(analytics).toContain("if (!config) return");
    expect(analytics).toContain("opt_in_capturing");
    expect(analytics).toContain("opt_out_capturing");
    expect(analytics).not.toContain("started.current");
    expect(Object.values(POSTHOG_EVENTS)).toEqual([
      "view_book_section",
      "click_book_cta",
      "click_pay_link",
      "view_final_cta",
    ]);
    expect(analytics).toContain("POSTHOG_EVENTS.view_book_section");
    expect(analytics).toContain("POSTHOG_EVENTS.click_book_cta");
    expect(analytics).toContain("POSTHOG_EVENTS.click_pay_link");
    expect(analytics).toContain("POSTHOG_EVENTS.view_final_cta");
    expect(analytics).toContain("[data-final-cta]");
    expect(analytics).not.toContain("book_section_view");
    expect(analytics).not.toContain("book_cta_click");
    expect(analytics).not.toContain("pay_link_click");
    expect(source("components/BookingForm.tsx")).toContain('data-final-cta=""');
  });

  it("adds only the PostHog ingest host to connect-src", () => {
    expect(connectSrc(undefined)).toBe("'self'");
    expect(connectSrc("")).toBe("'self'");
    expect(connectSrc("http://us.i.posthog.com")).toBe("'self'");
    expect(posthogConnectSource("https://us.i.posthog.com")).toBe("https://us.i.posthog.com");
    expect(connectSrc("https://us.i.posthog.com")).toBe("'self' https://us.i.posthog.com");
    const csp = source("next.config.mjs");
    expect(csp).toContain("script-src 'self' 'unsafe-inline'");
    expect(csp).not.toMatch(/cdn|unpkg|jsdelivr|fonts\.googleapis|stripe\.com/);
    expect(csp).toContain("connectSrc(process.env.NEXT_PUBLIC_POSTHOG_HOST)");
  });
});

describe("booking form legal notice", () => {
  it("renders the privacy notice and the age line verbatim", () => {
    const html = renderToStaticMarkup(createElement(BookingForm));
    const text = stripTags(html);
    expect(text).toContain(
      "We use your details to answer your request, and to schedule and deliver your session. See our Privacy Policy.",
    );
    expect(text).toContain(
      "You must be 18 or older. We do not knowingly collect information from children.",
    );
    const formEnd = html.indexOf("</form>");
    expect(html.indexOf('href="https://dobeu.net/privacy"')).toBeGreaterThan(formEnd);
    const buttonAt = html.indexOf(">Continue to payment<");
    const ageAt = html.indexOf("You must be 18 or older. We do not knowingly collect information from children.");
    expect(buttonAt).toBeGreaterThan(-1);
    expect(ageAt).toBeGreaterThan(buttonAt);
    expect(ageAt).toBeLessThan(formEnd);
  });
});

describe("footer legal links", () => {
  it("points Privacy at dobeu.net/privacy and Terms at session terms", () => {
    const footer = source("components/Footer.tsx");
    expect(footer).toContain('href: "https://dobeu.net/privacy"');
    expect(footer).toContain('href: "https://dobeu.net/session-terms"');
    expect(footer).not.toContain('href: "/terms"');
    expect(footer).not.toContain("https://dobeu.net/terms");
  });
});
