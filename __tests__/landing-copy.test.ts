import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createElement, type ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import BookingForm from "@/components/BookingForm";
import Footer from "@/components/Footer";
import Hero from "@/components/Hero";
import HowItWorks from "@/components/HowItWorks";
import SessionFacts from "@/components/SessionFacts";
import { SESSION_CONTACT_EMAIL } from "@/lib/contact";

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

function textOf(node: ReactElement) {
  return stripTags(renderToStaticMarkup(node))
    .replaceAll("&#x27;", "'")
    .replaceAll("&apos;", "'")
    .replaceAll("&amp;", "&");
}

describe("landing copy", () => {
  it("renders the session facts verbatim", () => {
    const text = textOf(createElement(SessionFacts));
    expect(text).toContain(
      "We'll contact you within 2 business days of payment to set a time. If we can't schedule within 30 days, you get a full refund.",
    );
    expect(text).toContain(
      "Cancel 24 or more hours before your session for a full refund. You get one free reschedule with 24 hours' notice. If we cancel, you get a full refund. If you cancel with less than 24 hours' notice, or don't show up, the fee isn't refunded.",
    );
    expect(text).toContain("Don't share passwords; use screen share instead.");
  });

  it("keeps one hero CTA and does not animate the H1", () => {
    const hero = source("components/Hero.tsx");
    expect(hero).toContain("Set up a task you repeat with AI on the tools you already use, in one session.");
    expect(hero).not.toContain("Start setting up AI on the tools you already use, in one session.");
    expect(hero).not.toContain("Set up AI on the tools you already use.");
    expect(textOf(createElement(HowItWorks))).toContain("What we set up and next steps.");
    expect(source("components/HowItWorks.tsx")).not.toContain("a short playbook");
    expect(source("components/HowItWorks.tsx")).not.toContain("We come prepared");
    expect(source("app/layout.tsx")).not.toContain("Set up AI on the tools you already use.");
    expect(source("app/landing.css")).toContain("font-size: var(--type-h1);");
    expect(source("app/tokens.css")).toContain("--type-h1: clamp(2.375rem, 6.2vw, 4.25rem);");
    expect(hero).not.toContain("anim-rise");
    expect(hero).not.toContain("$249");
    expect(textOf(createElement(Hero))).toContain(
      "Cancel 24 or more hours before your session for a full refund.",
    );
    const cta = source("components/BookCta.tsx");
    expect(cta).toContain("Book a session");
    expect(cta).toContain('href="#book"');
    expect(cta).toContain('data-cta="hero"');
  });

  it("puts the price line directly above the pay button", () => {
    const html = renderToStaticMarkup(createElement(BookingForm));
    const priceAt = html.indexOf('id="price-line"');
    const payAt = html.indexOf('id="pay"');
    expect(priceAt).toBeGreaterThan(-1);
    expect(payAt).toBeGreaterThan(priceAt);
    const text = stripTags(html);
    expect(text).toContain("$249, charged when you book");
    expect(text).toContain("$249 · one session · 60 minutes");
    expect(text.match(/\$249/g)).toEqual(["$249", "$249"]);
    expect(text).toContain("Continue to payment");
    expect(text).toContain(
      "I agree to the Learn with Dobeu Session Terms (opens in a new tab). I get a full refund if I cancel 24 or more hours before my session, one free reschedule, and a full refund if Dobeu cancels.",
    );
  });

  it("uses the Session Terms contact email and does not link dobeu.net/terms", () => {
    expect(SESSION_CONTACT_EMAIL).toBe("jeremyw@dobeu.net");
    const footer = textOf(createElement(Footer));
    expect(footer).toContain("Dobeu Tech Solutions LLC, a New Jersey limited liability company");
    expect(footer).toContain(SESSION_CONTACT_EMAIL);
    expect(footer).toContain("Privacy Policy");
    expect(footer).toContain("Session Terms");
    const footerSource = source("components/Footer.tsx");
    expect(footerSource).not.toContain("https://dobeu.net/terms");
    expect(source("components/BookingForm.tsx")).not.toContain("https://dobeu.net/terms");
    expect(source("components/Navbar.tsx")).not.toContain("Request a 1-on-1 session");
  });

  it("bundles Inter and GSAP locally", () => {
    const layout = source("app/layout.tsx");
    expect(layout).toContain('next/font/local');
    expect(layout).not.toContain("next/font/google");
    expect(layout).toContain("inter-latin-wght.woff2");
    const motion = source("components/LandingMotionInner.tsx");
    expect(motion).toContain('from "gsap"');
    expect(motion).toContain('from "gsap/ScrollTrigger"');
    expect(motion).toContain("useGSAP");
    expect(source("components/LandingMotion.tsx")).toContain('import("./LandingMotionInner")');
    expect(source("package.json")).toContain('"gsap"');
    const bundled = source("next.config.mjs");
    expect(bundled).not.toMatch(/cdn|unpkg|jsdelivr|fonts\.googleapis/);
  });

  it("sends click_pay_link to the document listener Analytics registers", () => {
    const track = source("lib/analytics.ts");
    expect(track).toContain('document.dispatchEvent(new CustomEvent("lp:track"');
    expect(track).not.toContain("window.dispatchEvent");
    expect(source("components/Analytics.tsx")).toContain('document.addEventListener("lp:track", onTrack)');
  });
});

describe("QA round 2 product fixes", () => {
  it("keeps the workflow route as a wide S-curve, not a 14-unit wobble", () => {
    const src = source("components/HeroFlow.tsx");
    expect(src).toContain('d="M22 40 C22 70 78 90 78 120"');
    expect(src).toContain('d="M78 120 C78 150 22 170 22 200"');
    expect(src).toContain('d="M22 200 C22 230 78 250 78 280"');
    expect(src).not.toContain("M46 40");
  });

  it("gives the terms checkbox a 44×44 hit target", () => {
    const css = source("app/landing.css");
    expect(css).toMatch(
      /\.lp \.agree input\[type="checkbox"\]\s*\{[^}]*width:\s*44px[^}]*height:\s*44px/s,
    );
  });

  it("replaces the pay spinner with a label change and does not loop a spin animation", () => {
    const form = source("components/BookingForm.tsx");
    const css = source("app/landing.css");
    expect(form).toContain("Opening checkout…");
    expect(form).not.toMatch(/className="spin"/);
    expect(css).not.toMatch(/lp-spin/);
  });

  it("reveals .rv with transform only", () => {
    const src = source("components/LandingMotionInner.tsx");
    expect(src).not.toMatch(/opacity:\s*0\.65/);
    expect(src).toMatch(/fromTo\(items\.slice\(0, 5\), \{ y: 12 \}/);
  });
});
