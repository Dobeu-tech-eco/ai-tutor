"use client";

import { useEffect, useRef } from "react";
import { useCookieConsent } from "@/hooks/use-cookie-consent";
import { hasGlobalPrivacyControl, shouldAllowOptionalAnalytics } from "@/lib/privacy-signals";
import {
  posthogClientConfig,
  POSTHOG_EVENTS,
  POSTHOG_INIT,
  type PostHogEventName,
} from "@/lib/posthog";

type Capturer = {
  capture: (event: PostHogEventName, props?: Record<string, string>) => void;
};

type TrackDetail = { name?: PostHogEventName; props?: Record<string, string> };

function watchOnce(
  posthog: Capturer,
  el: Element | null,
  event: PostHogEventName,
  props: Record<string, string> | undefined,
  threshold: number,
  seen: Set<PostHogEventName>,
  observers: IntersectionObserver[],
) {
  if (!el || seen.has(event)) return;
  const observer = new IntersectionObserver(
    (entries) => {
      if (hasGlobalPrivacyControl() || seen.has(event) || !entries.some((entry) => entry.isIntersecting)) return;
      seen.add(event);
      posthog.capture(event, props);
      observer.disconnect();
    },
    { threshold },
  );
  observer.observe(el);
  observers.push(observer);
}

/**
 * Loads PostHog only after analytics consent, and only for a public phc_ key.
 * Unset env or a phx_ key never imports the SDK.
 * mask_all_inputs, session recording off, autocapture off.
 */
export function Analytics() {
  const { consent, isGPC } = useCookieConsent();
  const seenViews = useRef(new Set<PostHogEventName>());
  const generation = useRef(0);
  const armed = useRef(false);

  useEffect(() => {
    const token = ++generation.current;
    if (hasGlobalPrivacyControl()) return;

    const config = posthogClientConfig({
      key: process.env.NEXT_PUBLIC_POSTHOG_KEY,
      host: process.env.NEXT_PUBLIC_POSTHOG_HOST,
    });
    if (!config) return;

    const observers: IntersectionObserver[] = [];
    const onClick = (event: MouseEvent) => {
      if (hasGlobalPrivacyControl()) return;
      const el = (event.target as Element | null)?.closest("a,button");
      if (!el) return;
      const href = el.getAttribute("href");
      if (href !== "#book" && !el.hasAttribute("data-book-cta")) return;
      void import("posthog-js").then(({ default: posthog }) => {
        if (generation.current !== token || hasGlobalPrivacyControl()) return;
        posthog.capture(POSTHOG_EVENTS.click_book_cta, {
          location: el.getAttribute("data-cta") || "hero",
        });
      });
    };
    const onTrack = (event: Event) => {
      if (hasGlobalPrivacyControl()) return;
      const detail = (event as CustomEvent<TrackDetail>).detail;
      if (detail?.name !== POSTHOG_EVENTS.click_pay_link) return;
      void import("posthog-js").then(({ default: posthog }) => {
        if (generation.current !== token || hasGlobalPrivacyControl()) return;
        posthog.capture(POSTHOG_EVENTS.click_pay_link, detail.props);
      });
    };

    if (!shouldAllowOptionalAnalytics(consent.analytics)) {
      if (armed.current) {
        void import("posthog-js").then(({ default: posthog }) => {
          if (generation.current !== token) return;
          if (posthog.__loaded) posthog.opt_out_capturing();
        });
      }
      return () => {
        for (const item of observers) item.disconnect();
        document.removeEventListener("click", onClick);
        document.removeEventListener("lp:track", onTrack);
      };
    }

    armed.current = true;
    void import("posthog-js").then(({ default: posthog }) => {
      if (generation.current !== token || !shouldAllowOptionalAnalytics(consent.analytics)) return;
      if (!posthog.__loaded) {
        posthog.init(config.key, {
          api_host: config.host,
          disable_session_recording: POSTHOG_INIT.disable_session_recording,
          session_recording: { maskAllInputs: POSTHOG_INIT.mask_all_inputs },
          autocapture: false,
          capture_pageview: true,
          capture_pageleave: false,
        });
      }
      posthog.opt_in_capturing();
      watchOnce(
        posthog,
        document.getElementById("book"),
        POSTHOG_EVENTS.view_book_section,
        undefined,
        0.35,
        seenViews.current,
        observers,
      );
      watchOnce(
        posthog,
        document.querySelector("[data-final-cta]"),
        POSTHOG_EVENTS.view_final_cta,
        { cta: "pay" },
        1,
        seenViews.current,
        observers,
      );
      document.addEventListener("click", onClick);
      document.addEventListener("lp:track", onTrack);
    });

    return () => {
      generation.current++;
      for (const item of observers) item.disconnect();
      document.removeEventListener("click", onClick);
      document.removeEventListener("lp:track", onTrack);
    };
  }, [consent.analytics, isGPC]);

  return null;
}
