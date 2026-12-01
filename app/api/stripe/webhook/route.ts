import { handleStripeWebhook } from "@/lib/stripe-webhook";

export const runtime = "nodejs";

export async function POST(req: Request): Promise<Response> {
  return handleStripeWebhook(req, {
    secret: process.env.STRIPE_WEBHOOK_SECRET,
    posthogKey: process.env.NEXT_PUBLIC_POSTHOG_KEY,
    posthogHost: process.env.NEXT_PUBLIC_POSTHOG_HOST,
  });
}
