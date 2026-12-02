export function Mark({ size = 32, workflow = false }: { size?: number; workflow?: boolean }) {
  const id = workflow ? "workflow-mark" : "site-mark";
  return (
    <svg width={size} height={size} viewBox="0 0 500 500" aria-hidden="true">
      <defs>
        <mask id={id + "-violet"} maskUnits="userSpaceOnUse" x="0" y="0" width="500" height="500">
          <rect width="500" height="500" fill="var(--canvas)" />
          <circle cx="315" cy="235" r="78" fill="var(--mask-cut)" />
        </mask>
        <mask id={id + "-amber"} maskUnits="userSpaceOnUse" x="0" y="0" width="500" height="500">
          <rect width="500" height="500" fill="var(--canvas)" />
          <circle cx="175" cy="248" r="122" fill="var(--mask-cut)" />
        </mask>
        <mask id={id + "-deep"} maskUnits="userSpaceOnUse" x="0" y="0" width="500" height="500">
          <rect width="500" height="500" fill="var(--canvas)" />
          <circle cx="175" cy="248" r="122" fill="var(--mask-cut)" />
          <circle cx="315" cy="235" r="78" fill="var(--mask-cut)" />
        </mask>
      </defs>
      <g data-arrival-disc="deep">
        <circle cx="322" cy="258" r="105" fill="var(--mark-deep)" mask={`url(#${id}-deep)`} />
      </g>
      <g data-arrival-disc="violet">
        <circle cx="175" cy="248" r="122" fill="var(--mark-violet)" mask={`url(#${id}-violet)`} />
      </g>
      <g data-arrival-disc="amber">
        <circle cx="315" cy="235" r="78" fill="var(--mark-amber)" mask={`url(#${id}-amber)`} />
      </g>
    </svg>
  );
}
