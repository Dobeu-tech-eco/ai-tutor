import { TERMS_REDIRECT } from "@/lib/redirects";

/** 301 to the general site terms. Session terms live at dobeu.net/session-terms. */
export function GET(): Response {
  return new Response(null, {
    status: 301,
    headers: { Location: TERMS_REDIRECT },
  });
}
