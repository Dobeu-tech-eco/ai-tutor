import styles from "./overlap.module.css";

export default function OverlapMark() {
  return (
    <div className={styles.art} aria-hidden="true">
      <svg className={styles.mark} viewBox="-64 -84 628 510" focusable="false">
        <defs>
          <mask id="overlap-cut-deep" maskUnits="userSpaceOnUse" x="-500" y="-500" width="1500" height="1500">
            <rect x="-500" y="-500" width="1500" height="1500" fill="white" />
            <circle cx="175" cy="248" r="122" fill="black" data-overlap-cut="deep:violet" />
            <circle cx="315" cy="235" r="78" fill="black" data-overlap-cut="deep:amber" />
          </mask>
          <mask id="overlap-cut-violet" maskUnits="userSpaceOnUse" x="-500" y="-500" width="1500" height="1500">
            <rect x="-500" y="-500" width="1500" height="1500" fill="white" />
            <circle cx="315" cy="235" r="78" fill="black" data-overlap-cut="violet:amber" />
          </mask>
          <mask id="overlap-cut-amber" maskUnits="userSpaceOnUse" x="-500" y="-500" width="1500" height="1500">
            <rect x="-500" y="-500" width="1500" height="1500" fill="white" />
            <circle cx="175" cy="248" r="122" fill="black" data-overlap-cut="amber:violet" />
          </mask>
        </defs>
        <g transform="translate(0 -78)">
          {/* The circles and cuts are the official Dobeu mark; each cut follows its source sphere during playback. */}
          <g data-overlap-orb="deep">
            <g mask="url(#overlap-cut-deep)">
              <circle cx="322" cy="258" r="105" fill="var(--brand-indigo-deep)" />
              <path className={styles.highlight} data-overlap-highlight d="M258 223a74 74 0 0 1 32-32" />
            </g>
          </g>
          <g data-overlap-orb="violet">
            <g mask="url(#overlap-cut-violet)">
              <circle cx="175" cy="248" r="122" fill="var(--brand-indigo-primary)" />
              <path className={styles.highlight} data-overlap-highlight d="M102 202a88 88 0 0 1 38-36" />
            </g>
          </g>
          <g data-overlap-orb="amber">
            <g mask="url(#overlap-cut-amber)">
              <circle cx="315" cy="235" r="78" fill="var(--brand-amber-warm)" />
              <path className={styles.highlight} data-overlap-highlight d="M270 210a54 54 0 0 1 22-22" />
            </g>
          </g>
        </g>
      </svg>
      <p className={styles.caption} data-overlap-wordmark>Learn with Dobeu</p>
    </div>
  );
}
