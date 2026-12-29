import { isTestModePaymentLink } from "@/lib/payment-link";
import { handleStripeWebhook } from "@/lib/stripe-webhook";

export const runtime = "nodejs";

export async function POST(req: Request): Promise<Response> {
  // A test checkout never falls back to the live signing secret.
  const sandbox = isTestModePaymentLink(process.env.NEXT_PUBLIC_SESSION_PAYMENT_LINK?.trim() ?? "");
  return handleStripeWebhook(req, {
    secret: sandbox ? process.env.STRIPE_SANDBOX_WEBHOOK_SECRET : process.env.STRIPE_WEBHOOK_SECRET,
  });
}
