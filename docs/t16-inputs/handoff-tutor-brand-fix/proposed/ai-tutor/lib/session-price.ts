/**
 * Session fee display. Flip SHOW_SESSION_PRICE to true only when a live
 * Stripe price or Payment Link exists for the $249 Learn with Dobeu session.
 * Until then the fee is not shown anywhere (hero, #book intro, success state,
 * Open Graph, or metadata).
 */
export const SHOW_SESSION_PRICE = false;
export const SESSION_PRICE_USD = 249;
export const SESSION_PRICE_LABEL = "$249";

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
      "Jeremy will reach out within a day with a proposed time. The session is $249; no payment is taken until we confirm the booking. Check your inbox — sometimes it lands in spam.",
  },
} as const;

export type SessionFeeSlot = keyof typeof COPY.hidden;

export function sessionFeeCopy(slot: SessionFeeSlot): string {
  return COPY[SHOW_SESSION_PRICE ? "shown" : "hidden"][slot];
}
