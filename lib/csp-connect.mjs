/** https origin from NEXT_PUBLIC_POSTHOG_HOST, or null when it should not be added. */
export function posthogConnectSource(host) {
  if (typeof host !== "string") return null;
  const trimmed = host.trim();
  if (!trimmed) return null;
  let url;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;
  if (url.username || url.password) return null;
  return url.origin;
}

/** connect-src stays 'self' unless a PostHog ingest host is configured. */
export function connectSrc(host) {
  const extra = posthogConnectSource(host);
  return extra ? `'self' ${extra}` : "'self'";
}
