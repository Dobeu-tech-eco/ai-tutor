"use client";

import { useState, useEffect, useCallback } from "react";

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
  const raw = parseCookie(COOKIE_NAME);
  if (!raw) return { decided: false, analytics: false, marketing: false };
  try {
    const parsed = JSON.parse(raw) as { analytics?: unknown; marketing?: unknown };
    return {
      decided: true,
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
    };
  } catch {
    return { decided: false, analytics: false, marketing: false };
  }
}

function isDNT(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;
  return navigator.doNotTrack === "1" || (window as Window & { doNotTrack?: string }).doNotTrack === "yes";
}

function broadcastConsentChange() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event(CONSENT_EVENT));
}

export function useCookieConsent() {
  const [consent, setConsentState] = useState<ConsentState>({
    decided: false,
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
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

  const acceptAll = useCallback(() => {
    const state: ConsentState = { decided: true, analytics: true, marketing: true };
    writeCookie(COOKIE_NAME, JSON.stringify({ analytics: true, marketing: true }), COOKIE_MAX_AGE);
    setConsentState(state);
    broadcastConsentChange();
  }, []);

  const declineAll = useCallback(() => {
    const state: ConsentState = { decided: true, analytics: false, marketing: false };
    writeCookie(COOKIE_NAME, JSON.stringify({ analytics: false, marketing: false }), COOKIE_MAX_AGE);
    setConsentState(state);
    broadcastConsentChange();
  }, []);

  const savePreferences = useCallback((prefs: Omit<ConsentState, "decided">) => {
    const state: ConsentState = { decided: true, ...prefs };
    writeCookie(COOKIE_NAME, JSON.stringify(prefs), COOKIE_MAX_AGE);
    setConsentState(state);
    broadcastConsentChange();
  }, []);

  return { consent, acceptAll, declineAll, savePreferences, isDNT: isDNT() };
}

declare global {
  interface Window {
    openCookiePreferences?: () => void;
  }
}
