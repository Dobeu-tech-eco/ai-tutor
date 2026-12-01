import { bookRedirectPath } from "@/lib/redirects";

export function GET(request: Request): Response {
  return new Response(null, {
    status: 307,
    headers: { Location: bookRedirectPath(request.url) },
  });
}
