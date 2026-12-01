"use client";

import { useEffect, useRef } from "react";
import { useCookieConsent } from "@/hooks/use-cookie-consent";
import {
  posthogClientConfig,
  POSTHOG_EVENTS,
  POSTHOG_INIT,
  type PostHogEventName,
} from "@/lib/posthog";

type Capturer = { capture: (event: PostHogEventName) => void };

function watchOnce(posthog: Capturer, el: Element | null, event: PostHogEventName, observers: IntersectionObserver[]) {
  if (!el) return;
  let seen = false;
  const observer = new IntersectionObserver(
    (entries) => {
      if (seen || !entries.some((entry) => entry.isIntersecting)) return;
      seen = true;
      posthog.capture(event);
      observer.disconnect();
    },
    { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
  );
  observer.observe(el);
  observers.push(observer);
}

/**
 * Loads PostHog only after analytics consent, and only for a public phc_ key.
 * Unset env or a phx_ key never imports the SDK.
 */
export function Analytics() {
  const { consent } = useCookieConsent();
  const started = useRef(false);

  useEffect(() => {
    const config = posthogClientConfig({
      key: process.env.NEXT_PUBLIC_POSTHOG_KEY,
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    });
    if (!config) return;

    if (!consent.analytics) {
      if (!started.current) return;
      void import("posthog-js").then(({ default: posthog }) => {
        if (posthog.__loaded) posthog.opt_out_capturing();
      });
      return;
    }

    if (started.current) return;
    started.current = true;

    const observers: IntersectionObserver[] = [];
    const onClick = (event: MouseEvent) => {
      const el = (event.target as Element | null)?.closest("a,button");
      if (!el) return;
      void import("posthog-js").then(({ default: posthog }) => {
        if (el.getAttribute("data-analytics") === "pay_link") {
          if (event.defaultPrevented) return;
          posthog.capture(POSTHOG_EVENTS.click_pay_link);
          return;
        }
        const href = el.getAttribute("href");
        if (href === "#book" || el.hasAttribute("data-book-cta")) {
          posthog.capture(POSTHOG_EVENTS.click_book_cta);
        }
      });
    };

    void import("posthog-js").then(({ default: posthog }) => {
      posthog.init(config.key, {
        api_host: config.host,
        disable_session_recording: POSTHOG_INIT.disable_session_recording,
        session_recording: { maskAllInputs: POSTHOG_INIT.mask_all_inputs },
        autocapture: false,
        capture_pageview: false,
        capture_pageleave: false,
      });
      posthog.opt_in_capturing();

      watchOnce(posthog, document.getElementById("book"), POSTHOG_EVENTS.view_book_section, observers);
      watchOnce(posthog, document.querySelector("[data-final-cta]"), POSTHOG_EVENTS.view_final_cta, observers);
      document.addEventListener("click", onClick);
    });

    return () => {
      for (const item of observers) item.disconnect();
      document.removeEventListener("click", onClick);
    };
  }, [consent.analytics]);

  return null;
}
