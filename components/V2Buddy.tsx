import { isTutorV2Enabled } from "@/lib/tutor-flags";

/**
 * Optional V2 mascot: one plain disc, tutor-only.
 * Must never be mounted in or beside the navbar logo.
 */
export default function V2Buddy() {
  if (!isTutorV2Enabled()) return null;

  return (
    <span
      className="v2-buddy"
      aria-hidden="true"
      data-testid="tutor-v2-buddy"
    />
  );
}
