import { POSTHOG_EVENTS, type PostHogEventName } from "@/lib/posthog";

export type TrackProps = Record<string, string>;

/**
 * Explicit event. Analytics listens only after a public phc_ key is configured
 * and analytics consent is on. Otherwise this is a no-op.
 */
export function track(name: PostHogEventName, props?: TrackProps) {
  if (typeof document === "undefined") return;
  document.dispatchEvent(new CustomEvent("lp:track", { detail: { name, props } }));
}

export { POSTHOG_EVENTS };
