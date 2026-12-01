/** Init flags required for this host. A phx_ key never reaches this object. */
export const POSTHOG_INIT = {
  mask_all_inputs: true,
  disable_session_recording: true,
} as const;

export const POSTHOG_EVENTS = {
  view_book_section: "view_book_section",
  click_book_cta: "click_book_cta",
  click_pay_link: "click_pay_link",
  view_final_cta: "view_final_cta",
} as const;

/** Server-only. Fired from the Stripe webhook, not from the page. */
export const BOOKING_CONFIRMED_EVENT = "booking_confirmed";

export type PostHogEventName = (typeof POSTHOG_EVENTS)[keyof typeof POSTHOG_EVENTS];

export type PostHogClientConfig = {
  key: string;
  host: string;
  mask_all_inputs: true;
  disable_session_recording: true;
};

/**
 * No key, no host, or any key that is not a public phc_ project key:
 * do nothing. phx_ keys are refused here.
 */
export function posthogClientConfig(env: {
  key?: string;
  host?: string;
}): PostHogClientConfig | null {
  const key = env.key?.trim() ?? "";
  const host = env.host?.trim() ?? "";
  if (!key || !host) return null;
  if (!key.startsWith("phc_")) return null;
  return {
    key,
    host,
    mask_all_inputs: POSTHOG_INIT.mask_all_inputs,
    disable_session_recording: POSTHOG_INIT.disable_session_recording,
  };
}
