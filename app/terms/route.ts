import { TERMS_REDIRECT } from "@/lib/redirects";

/** 301 to the session terms. This host does not render a tutor /terms page. */
export function GET(): Response {
  return new Response(null, {
    status: 301,
    headers: { Location: TERMS_REDIRECT },
  });
}
