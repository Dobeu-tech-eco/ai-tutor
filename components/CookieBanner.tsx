"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useCookieConsent, type ConsentState } from "@/hooks/use-cookie-consent";
import { PRIVACY_SIGNAL_NOTICE } from "@/lib/privacy-signals";

const PRIVACY_URL = "https://dobeu.net/privacy";

/**
 * Port of dobeu.net's CookieBanner. Analytics stays off until the visitor
 * opts in. This notice covers tutor.dobeu.net.
 */
export function CookieBanner() {
  const { ready, consent, acceptAll, declineAll, savePreferences, isDNT, isGPC } = useCookieConsent();
  const dialog = useRef<HTMLDialogElement>(null);
  const banner = useRef<HTMLDivElement>(null);
  const openedFromBanner = useRef(false);
  const [draft, setDraft] = useState<Omit<ConsentState, "decided">>({
    analytics: false,
    marketing: false,
  });

  // Native close events arrive asynchronously. Let the dialog own its open state
  // so an earlier close cannot undo an immediate keyboard reopen.
  useEffect(() => {
    window.openCookiePreferences = () => {
      openedFromBanner.current = false;
      setDraft({ analytics: consent.analytics, marketing: consent.marketing });
      dialog.current?.showModal();
    };
    return () => {
      delete window.openCookiePreferences;
    };
  }, [consent]);

  useEffect(() => {
    const el = banner.current;
    const root = document.documentElement;
    if (!ready) return;
    if (!el) {
      root.style.setProperty("--cookie-banner-space", "0px");
      return () => { root.style.removeProperty("--cookie-banner-space"); };
    }
    const observer = new ResizeObserver(() => {
      const height = Math.ceil(el.getBoundingClientRect().height);
      root.style.setProperty("--cookie-banner-space", `${height + 16}px`);
    });
    observer.observe(el);
    return () => {
      observer.disconnect();
      root.style.removeProperty("--cookie-banner-space");
    };
  }, [ready, consent.decided, isDNT]);

  if (isDNT) return null;

  function commitChoice(save: () => void, fromBanner: boolean) {
    save();
    dialog.current?.close();
    // Closing restores the opener, but the banner and its buttons are about to
    // disappear. Safari never focuses a tapped button, so do not check for focus.
    if (fromBanner) document.getElementById("main")?.focus({ preventScroll: true });
  }

  return (
    <>
      {ready && (
        <dialog
          ref={dialog}
          aria-labelledby="cookie-prefs-title"
          className="cookie-panel"
        >
          <button type="button" className="cookie-close" onClick={() => dialog.current?.close()}>
            Close
          </button>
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
            checked={draft.analytics && !isGPC}
            disabled={isGPC}
            onChange={(value) => setDraft((current) => ({ ...current, analytics: value }))}
          />
          <CategoryRow
            label="Marketing communications"
            description="Follow-up email if you later opt in. Off until you allow it."
            checked={draft.marketing}
            onChange={(value) => setDraft((current) => ({ ...current, marketing: value }))}
          />
          <div className="cookie-actions">
            <button type="button" className="ds-btn-primary" onClick={() => commitChoice(() => savePreferences(draft), openedFromBanner.current)}>
              Save preferences
            </button>
            <button type="button" className="ds-btn-ghost" onClick={() => commitChoice(acceptAll, openedFromBanner.current)}>
              Accept all
            </button>
            <button type="button" className="ds-btn-ghost" onClick={() => commitChoice(declineAll, openedFromBanner.current)}>
              Decline all
            </button>
          </div>
        </dialog>
      )}
      {!consent.decided && (
        <div
          ref={banner}
          role="region"
          aria-label="Cookie notice"
          data-testid="cookie-banner"
          data-pending={ready ? undefined : ""}
          className="cookie-banner"
        >
          <p>
            Optional cookies on tutor.dobeu.net stay off until you choose.{" "}
            <a href={PRIVACY_URL}>Privacy</a>
            {" · "}
            <button
              type="button"
              className="cookie-text-btn"
              onClick={() => {
                openedFromBanner.current = true;
                setDraft({ analytics: false, marketing: false });
                dialog.current?.showModal();
              }}
            >
              Manage
            </button>
            {isGPC && ` ${PRIVACY_SIGNAL_NOTICE}`}
          </p>
          <div className="cookie-actions">
            <button type="button" className="ds-btn-ghost" onClick={() => commitChoice(declineAll, true)}>
              Decline
            </button>
            <button type="button" className="ds-btn-primary" onClick={() => commitChoice(acceptAll, true)}>
              Accept all
            </button>
          </div>
        </div>
      )}
    </>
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
          {disabled && checked ? <span> Always on</span> : null}
        </label>
        <p id={`${id}-desc`}>{description}</p>
      </div>
    </div>
  );
}
