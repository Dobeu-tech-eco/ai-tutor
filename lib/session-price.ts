/**
 * Session fee display. SHOW_SESSION_PRICE is on because the public Payment
 * Link exists. The fee appears in the hero, the #book intro, and the success
 * state only — never in the title, Open Graph image, or sitemap.
 */
export const SHOW_SESSION_PRICE = true;
export const SESSION_PRICE_USD = 249;
export const SESSION_PRICE_LABEL = "$249";

/** One line directly above the pay control. Ink, body size, not a badge. */
export const PRICE_LINE = "$249 · one session · 60 minutes";

export const SESSION_TERMS_URL = "https://dobeu.net/session-terms";

export const CHECKBOX_BEFORE_TERMS = "I agree to the ";
export const CHECKBOX_TERMS_LABEL = "Learn with Dobeu Session Terms";
export const CHECKBOX_AFTER_TERMS =
  ". I get a full refund if I cancel 24 or more hours before my session, one free reschedule, and a full refund if Dobeu cancels.";

export const CHECKBOX_SENTENCE =
  CHECKBOX_BEFORE_TERMS + CHECKBOX_TERMS_LABEL + CHECKBOX_AFTER_TERMS;

const COPY = {
  hidden: {
    hero: "We'll reply within a day with a proposed time. No payment is taken when you request a session.",
    book: "Tell us a little about your work. We'll reply within a day with a proposed time. No payment is taken when you request a session.",
    success:
      "Jeremy will reach out within a day with a proposed time. Check your inbox — sometimes it lands in spam.",
  },
  shown: {
    hero: "One session, $249. We'll reply within a day with a proposed time. No payment is taken when you request a session.",
    book: "Tell us a little about your work. One session is $249. We'll reply within a day with a proposed time. No payment is taken when you request a session.",
    success:
      "Jeremy will reach out within a day with a proposed time. The session is $249. You pay only when you book through the Stripe checkout, and nothing is charged by sending this request. Check your inbox — sometimes it lands in spam.",
  },
} as const;

export type SessionFeeSlot = keyof typeof COPY.hidden;

export function sessionFeeCopy(slot: SessionFeeSlot): string {
  return COPY[SHOW_SESSION_PRICE ? "shown" : "hidden"][slot];
}
