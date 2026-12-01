import { PRIVACY_REDIRECT } from "@/lib/redirects";

export function GET(): Response {
  return new Response(null, {
    status: 301,
    headers: { Location: PRIVACY_REDIRECT },
  });
}
