/**
 * Session fee display. SHOW_SESSION_PRICE is on because the public Payment
 * Link exists. The fee appears in the hero, the #book intro, the receipt,
 * llms.txt and structured data. Never in the title, Open Graph image, or
 * sitemap. The "hidden" and "success" texts below are not shown anywhere.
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
    hero: "We'll reach out within 2 business days to set your session time.",
    book: "Tell us a little about your work. We'll reach out within 2 business days to set your session time.",
    success:
      "We'll reach out within 2 business days to set your session time. If we can't find a time within 30 days, you'll get a full refund.",
  },
  shown: {
    hero: "One session is $249, charged when you book. We'll reach out within 2 business days of payment to set your session time.",
    book: "Tell us a little about your work. One session is $249, charged when you book. We'll reach out within 2 business days of payment to set your session time.",
    success:
      "We'll reach out within 2 business days to set your session time. If we can't find a time within 30 days, you'll get a full refund. The session is $249, charged when you book.",
  },
} as const;

export type SessionFeeSlot = keyof typeof COPY.hidden;

export function sessionFeeCopy(slot: SessionFeeSlot): string {
  return COPY[SHOW_SESSION_PRICE ? "shown" : "hidden"][slot];
}
