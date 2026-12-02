"use client";

import { useEffect, useId, useState } from "react";
import { useCookieConsent, type ConsentState } from "@/hooks/use-cookie-consent";
import { PRIVACY_SIGNAL_NOTICE } from "@/lib/privacy-signals";

const PRIVACY_URL = "https://dobeu.net/privacy";

/**
 * Port of dobeu.net's CookieBanner. Analytics stays off until the visitor
 * opts in. This notice covers tutor.dobeu.net.
 */
export function CookieBanner() {
  const { consent, acceptAll, declineAll, savePreferences, isDNT, isGPC } = useCookieConsent();
  const [showPrefs, setShowPrefs] = useState(false);
  const [draft, setDraft] = useState<Omit<ConsentState, "decided">>({
    analytics: false,
    marketing: false,
  });

  useEffect(() => {
    window.openCookiePreferences = () => {
      setDraft({ analytics: consent.analytics, marketing: consent.marketing });
      setShowPrefs(true);
    };
    return () => {
      delete window.openCookiePreferences;
    };
  }, [consent]);

  if (isDNT) return null;
  if (consent.decided && !showPrefs) return null;

  if (showPrefs) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cookie-prefs-title"
        className="cookie-scrim"
      >
        <div className="cookie-panel">
          <h2 id="cookie-prefs-title">Cookie preferences</h2>
          <p>
            Choose which categories you allow on tutor.dobeu.net. Strictly necessary
            cookies cannot be disabled.{" "}
            <a href={PRIVACY_URL}>Privacy</a>
            {isGPC && ` ${PRIVACY_SIGNAL_NOTICE}`}
          </p>
          <CategoryRow
            label="Strictly necessary"
            description="Required to run the site. Always active."
            checked
            disabled
            onChange={() => {}}
          />
          <CategoryRow
            label="Analytics"
            description="PostHog, only after you opt in. Form fields are masked and session recording is off."
            checked={draft.analytics}
            onChange={(value) => setDraft((current) => ({ ...current, analytics: value }))}
          />
          <CategoryRow
            label="Marketing communications"
            description="Follow-up email if you later opt in. Off until you allow it."
            checked={draft.marketing}
            onChange={(value) => setDraft((current) => ({ ...current, marketing: value }))}
          />
          <div className="cookie-actions">
            <button type="button" className="ds-btn-primary" onClick={() => { savePreferences(draft); setShowPrefs(false); }}>
              Save preferences
            </button>
            <button type="button" className="ds-btn-ghost" onClick={() => { acceptAll(); setShowPrefs(false); }}>
              Accept all
            </button>
            <button type="button" className="ds-btn-ghost" onClick={() => { declineAll(); setShowPrefs(false); }}>
              Decline all
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-labelledby="cookie-banner-title"
      data-testid="cookie-banner"
      className="cookie-banner"
    >
      <p id="cookie-banner-title">
        Optional cookies on tutor.dobeu.net stay off until you choose.{" "}
        <a href={PRIVACY_URL}>Privacy</a>
        {" · "}
        <button
          type="button"
          className="cookie-text-btn"
          onClick={() => {
            setDraft({ analytics: false, marketing: false });
            setShowPrefs(true);
          }}
        >
          Manage
        </button>
        {isGPC && ` ${PRIVACY_SIGNAL_NOTICE}`}
      </p>
      <div className="cookie-actions">
        <button type="button" className="ds-btn-ghost" onClick={declineAll}>
          Decline
        </button>
        <button type="button" className="ds-btn-primary" onClick={acceptAll}>
          Accept all
        </button>
      </div>
    </div>
  );
}

function CategoryRow({
  label,
  description,
  checked,
  disabled,
  onChange,
}: {
  label: string;
  description: string;
  checked: boolean;
  disabled?: boolean;
  onChange: (value: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="cookie-row">
      <input
        id={id}
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
        aria-describedby={`${id}-desc`}
      />
      <div>
        <label htmlFor={id}>
          {label}
          {disabled ? <span> Always on</span> : null}
        </label>
        <p id={`${id}-desc`}>{description}</p>
      </div>
    </div>
  );
}
