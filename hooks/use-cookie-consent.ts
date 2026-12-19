"use client";

import { useCallback, useSyncExternalStore } from "react";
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

function getCookieSnapshot() {
  try {
    return isDNT() ? null : parseCookie(COOKIE_NAME);
  } catch {
    return null;
  }
}

function readConsent(raw: string | null | undefined): ConsentState {
  try {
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

function subscribe(onChange: () => void) {
  window.addEventListener(CONSENT_EVENT, onChange);
  return () => window.removeEventListener(CONSENT_EVENT, onChange);
}

export function useCookieConsent() {
  // The server snapshot is undefined. In the browser null means no readable cookie.
  const raw = useSyncExternalStore(subscribe, getCookieSnapshot, () => undefined);
  const dnt = raw !== undefined && isDNT();
  const isGPC = raw !== undefined && hasGlobalPrivacyControl();
  const consent = dnt
    ? { decided: true, analytics: false, marketing: false }
    : readConsent(raw);

  const savePreferences = useCallback((prefs: Omit<ConsentState, "decided">) => {
    const analytics = shouldAllowOptionalAnalytics(prefs.analytics);
    writeCookie(COOKIE_NAME, JSON.stringify({ ...prefs, analytics }), COOKIE_MAX_AGE);
    window.dispatchEvent(new Event(CONSENT_EVENT));
  }, []);

  const declineAll = useCallback(() => {
    savePreferences({ analytics: false, marketing: false });
  }, [savePreferences]);

  const acceptAll = useCallback(() => {
    savePreferences({ analytics: true, marketing: true });
  }, [savePreferences]);

  return {
    consent,
    acceptAll,
    declineAll,
    savePreferences,
    ready: raw !== undefined,
    isDNT: dnt,
    isGPC,
  };
}

declare global {
  interface Window {
    openCookiePreferences?: () => void;
  }
}
