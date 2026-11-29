import { isTutorV2Enabled } from "@/lib/tutor-flags";

const PURPLE = "#6B5CE7";
const PUPIL = "#1C1638";

/** 60% of the previous 1.9 outline. */
const STROKE = 1.14;

/** Soft dome: wider than tall, flatter along the bottom. */
const HEAD =
  "M9 30C9 16 16 11 24 11C32 11 39 16 39 30C39 37.2 33 39.6 24 39.6C15 39.6 9 37.2 9 30Z";
const EAR_LEFT = "M9 23C4.4 23 4.4 32.2 9 32.2Z";
const EAR_RIGHT = "M39 23C43.6 23 43.6 32.2 39 32.2Z";

/**
 * Zigzag spikes at 60% of the previous hair. Each valley is a point on the
 * head outline, so the stroke joins the head with no gap.
 */
const HAIR =
  "M17.44 12.36L16.21 7.78L20.32 11.39L18.89 6.06L23.20 11.02L21.57 4.93L26.08 11.12L24.65 5.79L28.96 11.73L27.73 7.15";

const HAIR_TIPS = [
  [16.21, 7.78],
  [18.89, 6.06],
  [21.57, 4.93],
  [24.65, 5.79],
  [27.73, 7.15],
] as const;

const LENS_L = { cx: 19, cy: 27.2, r: 4.7 };
const LENS_R = { cx: 28.4, cy: 27.2, r: 4.7 };

type BuddyVariant = "a" | "b";

function rimWidth(variant: BuddyVariant): number {
  switch (variant) {
    case "a":
      return 1.2;
    case "b":
      return 0.54;
    default: {
      const unreachable: never = variant;
      return unreachable;
    }
  }
}

function BuddyFace({ variant }: { variant: BuddyVariant }) {
  return (
    <svg
      className={variant === "a" ? "is-a" : "is-b"}
      viewBox="-2 0 50 50"
      width="40"
      height="40"
      overflow="visible"
      focusable="false"
      data-variant={variant}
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
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={0.84} />
        ))}
      </g>
      <g
        fill="none"
        stroke={PURPLE}
        strokeWidth={rimWidth(variant)}
        strokeLinecap="round"
        data-part="glasses"
      >
        <circle cx={LENS_L.cx} cy={LENS_L.cy} r={LENS_L.r} />
        <circle cx={LENS_R.cx} cy={LENS_R.cy} r={LENS_R.r} />
        {variant === "a" ? (
          <g data-part="strap" strokeWidth={0.96}>
            <path d="M14.3 27.2C11.2 27.3 8.2 27.5 5.55 27.6" />
            <path d="M33.1 27.2C36.2 27.3 39.8 27.5 42.45 27.6" />
          </g>
        ) : (
          <g data-part="temple" strokeWidth={0.69}>
            <path d="M14.3 27.2L5.55 27.6" />
            <path d="M33.1 27.2L42.45 27.6" />
          </g>
        )}
      </g>
      {[LENS_L, LENS_R].map((lens) => (
        <g key={lens.cx} data-part="eye">
          <circle cx={lens.cx} cy={lens.cy} r={2.55} fill="#fff" stroke="none" />
          <circle cx={lens.cx} cy={lens.cy} r={1.35} fill={PUPIL} stroke="none" />
          <circle
            cx={lens.cx - 0.7}
            cy={lens.cy - 0.75}
            r={0.55}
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
    <span
      className="v2-buddy"
      aria-hidden="true"
      data-testid="tutor-v2-buddy"
      data-face="a"
    >
      <BuddyFace variant="a" />
      <BuddyFace variant="b" />
    </span>
  );
}
