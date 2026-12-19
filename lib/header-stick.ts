export const HEADER_UNSTICK_RATIO = 0.2;

/** Sticky headers that eat more than this share of the viewport should scroll away. */
export function headerShouldUnstick(headerHeight: number, viewportHeight: number): boolean {
  if (viewportHeight <= 0 || headerHeight <= 0) return false;
  return headerHeight > viewportHeight * HEADER_UNSTICK_RATIO;
}
