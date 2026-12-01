export const PRIVACY_REDIRECT = "https://dobeu.net/privacy";
/** Session terms. This host does not render a tutor /terms page. */
export const TERMS_REDIRECT = "https://dobeu.net/session-terms";

/** /book is an alias of /#book. The query string, including ?state= and ?price=, is kept. */
export function bookRedirectPath(requestUrl: string): string {
  const url = new URL(requestUrl);
  return `/${url.search}#book`;
}
