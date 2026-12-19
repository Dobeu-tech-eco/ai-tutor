import { isTestModePaymentLink } from "@/lib/payment-link";
import { SESSION_PAYMENT_LINK_ID, handleStripeWebhook } from "@/lib/stripe-webhook";

export const runtime = "nodejs";

export async function POST(req: Request): Promise<Response> {
  // Never send sandbox conversions to the production analytics project.
  if (isTestModePaymentLink(process.env.NEXT_PUBLIC_SESSION_PAYMENT_LINK?.trim() ?? "")) {
    const sandboxLinkId = process.env.STRIPE_SANDBOX_PAYMENT_LINK_ID?.trim();
    const key = process.env.POSTHOG_SANDBOX_KEY?.trim();
    const host = process.env.POSTHOG_SANDBOX_HOST?.trim();
    if (!sandboxLinkId || !/^plink_[a-zA-Z0-9]+$/.test(sandboxLinkId) ||
        sandboxLinkId === SESSION_PAYMENT_LINK_ID || !key?.startsWith("phc_") ||
        key === process.env.NEXT_PUBLIC_POSTHOG_KEY?.trim() || !host) {
      return new Response(null, { status: 503 });
    }
    return handleStripeWebhook(req, {
      sandboxLinkId,
      secret: process.env.STRIPE_SANDBOX_WEBHOOK_SECRET,
      posthogKey: key,
      posthogHost: host,
    });
  }

  return handleStripeWebhook(req, {
    secret: process.env.STRIPE_WEBHOOK_SECRET,
    posthogKey: process.env.NEXT_PUBLIC_POSTHOG_KEY,
    posthogHost: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  });
}
