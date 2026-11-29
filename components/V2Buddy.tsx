import { isTutorV2Enabled } from "@/lib/tutor-flags";

const PURPLE = "#6B5CE7";
const PUPIL = "#1C1638";

/** Head, ears, and hair. */
const STROKE = 1.14;

/** Lens rims. Heavier than the outline so the frames stay readable at 40px. */
const RIM = 1.2;

const LENS_W = 8.2;
const LENS_H = 7.575;
const LENS_Y = 24.4375;
const LENS_CY = 28.225;
const LENS_LEFT = 13.5;
const LENS_RIGHT = 26.3;

/** Rounder than the earlier dome, still wider than tall. */
const HEAD =
  "M10 29C10 17.5 16 11.4 24 11.4C32 11.4 38 17.5 38 29C38 36.2 31.5 40.4 24 40.4C16.5 40.4 10 36.2 10 29Z";
const EAR_LEFT = "M10.39 24.19C6.05 24.35 6.05 32.75 10.74 32.95Z";
const EAR_RIGHT = "M37.61 24.19C41.95 24.35 41.95 32.75 37.26 32.95Z";

/** Three spikes. Each valley sits on the head so the stroke joins it. */
const HAIR =
  "M18.40 12.55L17.08 7.62L23.20 11.42L21.52 5.14L28.00 11.96L26.68 7.03";

const HAIR_TIPS = [
  [17.08, 7.62],
  [21.52, 5.14],
  [26.68, 7.03],
] as const;

const EYES = [
  { cx: 17.6, highlight: 16.95 },
  { cx: 30.4, highlight: 29.75 },
] as const;

function BuddyFace() {
  return (
    <svg
      viewBox="-2 0 50 50"
      width="40"
      height="40"
      overflow="visible"
      focusable="false"
    >
      <g
        fill="none"
        stroke={PURPLE}
        strokeWidth={STROKE}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d={HEAD} />
        <path d={EAR_LEFT} />
        <path d={EAR_RIGHT} />
      </g>
      <g
        fill="none"
        stroke={PURPLE}
        strokeWidth={STROKE}
        strokeLinejoin="round"
        strokeLinecap="round"
        data-part="crown"
      >
        <path d={HAIR} />
        {HAIR_TIPS.map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={0.5} />
        ))}
      </g>
      <g
        fill="none"
        stroke={PURPLE}
        strokeWidth={RIM}
        strokeLinejoin="round"
        strokeLinecap="round"
        data-part="glasses"
      >
        <rect x={LENS_LEFT} y={LENS_Y} width={LENS_W} height={LENS_H} rx={1.55} />
        <rect x={LENS_RIGHT} y={LENS_Y} width={LENS_W} height={LENS_H} rx={1.55} />
        <path
          d={`M${LENS_LEFT + LENS_W} ${LENS_CY}L${LENS_RIGHT} ${LENS_CY}`}
          strokeWidth={0.62}
          data-part="bridge"
        />
        <path d={`M${LENS_LEFT} ${LENS_CY}L7.18 28.39`} strokeWidth={0.7} />
        <path d={`M${LENS_RIGHT + LENS_W} ${LENS_CY}L40.82 28.39`} strokeWidth={0.7} />
      </g>
      {EYES.map((eye) => (
        <g key={eye.cx} data-part="eye">
          <circle cx={eye.cx} cy={LENS_CY} r={2.3} fill="#fff" stroke="none" />
          <circle cx={eye.cx} cy={LENS_CY} r={1.05} fill={PUPIL} stroke="none" />
          <circle
            cx={eye.highlight}
            cy={LENS_CY - 0.7}
            r={0.42}
            fill="#fff"
            stroke="none"
          />
        </g>
      ))}
    </svg>
  );
}

/**
 * Optional V2 mascot. Outline only, in tutor purple.
 * Must never be mounted in or beside the navbar logo.
 */
export default function V2Buddy() {
  if (!isTutorV2Enabled()) return null;

  return (
    <span className="v2-buddy" aria-hidden="true" data-testid="tutor-v2-buddy" data-face="a">
      <BuddyFace />
    </span>
  );
}
