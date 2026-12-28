/** Public Payment Link. Not a secret. Never a Stripe secret key. */
export const DEFAULT_SESSION_PAYMENT_LINK =
  "https://buy.stripe.com/cNi14ncYa8LT5aya147bW02";

export function isTestModePaymentLink(value: string): boolean {
  try {
    const url = new URL(value);
    return (
      url.protocol === "https:" &&
      url.hostname === "buy.stripe.com" &&
      url.pathname.includes("/test_")
    );
  } catch {
    return false;
  }
}

/**
 * True on a Vercel deployment other than production. Any set value except
 * "production" counts, so a new environment name starts out restricted. When
 * the variable is not exposed, a vercel.app address counts as well. A local run
 * has neither and keeps its own settings.
 */
export function isPreviewDeployment(vercelEnv: string | undefined, host: string | null): boolean {
  const env = vercelEnv?.trim() ?? "";
  if (env) return env !== "production";
  return /\.vercel\.app(?::\d+)?$/i.test(host ?? "");
}

/**
 * A test-mode Payment Link in NEXT_PUBLIC_SESSION_PAYMENT_LINK wins.
 * Otherwise the public preview link above is used. This does not call Stripe.
 */
export function sessionPaymentLink(
  envValue: string | undefined = process.env.NEXT_PUBLIC_SESSION_PAYMENT_LINK,
): string {
  const value = envValue?.trim() ?? "";
  if (isTestModePaymentLink(value)) return value;
  return DEFAULT_SESSION_PAYMENT_LINK;
}
