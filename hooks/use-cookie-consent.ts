"use client";

import { useState, useEffect, useCallback } from "react";
import { hasGlobalPrivacyControl, shouldAllowOptionalAnalytics } from "@/lib/privacy-signals";

export type ConsentCategory = "analytics" | "marketing";

export interface ConsentState {
  decided: boolean;
  analytics: boolean;
  marketing: boolean;
}

const COOKIE_NAME = "dobeu_cookie_consent";
const COOKIE_MAX_AGE = 365 * 24 * 60 * 60;
const CONSENT_EVENT = "dobeu:consent-changed";

function parseCookie(name: string): string | null {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name: string, value: string, maxAge: number) {
  const secure =
    typeof location !== "undefined" && location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; max-age=${maxAge}; path=/; SameSite=Lax${secure}`;
}

function readConsent(): ConsentState {
  try {
    const raw = parseCookie(COOKIE_NAME);
    if (!raw) return { decided: false, analytics: false, marketing: false };
    const parsed = JSON.parse(raw) as { analytics?: unknown; marketing?: unknown };
    return {
      decided: true,
      analytics: shouldAllowOptionalAnalytics(parsed.analytics === true),
      marketing: parsed.marketing === true,
    };
  } catch {
    return { decided: false, analytics: false, marketing: false };
  }
}

export function isDNT(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  return navigator.doNotTrack === "1" || (window as Window & { doNotTrack?: string }).doNotTrack === "yes";
}

function broadcastConsentChange() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(CONSENT_EVENT));
}

export function useCookieConsent() {
  // Match the server snapshot until browser privacy signals are available.
  const [mounted, setMounted] = useState(false);
  const [consent, setConsentState] = useState<ConsentState>({
    decided: false,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    setMounted(true);
    if (isDNT()) {
      setConsentState({ decided: true, analytics: false, marketing: false });
      return;
    }
    setConsentState(readConsent());

    const sync = () =>
      setConsentState(
        isDNT()
          ? { decided: true, analytics: false, marketing: false }
          : readConsent(),
      );
    window.addEventListener(CONSENT_EVENT, sync);
    return () => window.removeEventListener(CONSENT_EVENT, sync);
  }, []);

  const declineAll = useCallback(() => {
    const state: ConsentState = { decided: true, analytics: false, marketing: false };
    writeCookie(COOKIE_NAME, JSON.stringify({ analytics: false, marketing: false }), COOKIE_MAX_AGE);
    setConsentState(state);
    broadcastConsentChange();
  }, []);

  const savePreferences = useCallback((prefs: Omit<ConsentState, "decided">) => {
    const analytics = shouldAllowOptionalAnalytics(prefs.analytics);
    const state: ConsentState = { decided: true, ...prefs, analytics };
    writeCookie(COOKIE_NAME, JSON.stringify({ ...prefs, analytics }), COOKIE_MAX_AGE);
    setConsentState(state);
    broadcastConsentChange();
  }, []);

  const acceptAll = useCallback(() => {
    savePreferences({ analytics: true, marketing: true });
  }, [savePreferences]);

  const isGPC = mounted && hasGlobalPrivacyControl();
  return {
    consent: isGPC && consent.analytics ? { ...consent, analytics: false } : consent,
    acceptAll,
    declineAll,
    savePreferences,
    isDNT: mounted && isDNT(),
    isGPC,
  };
}

declare global {
  interface Window {
    openCookiePreferences?: () => void;
  }
}
