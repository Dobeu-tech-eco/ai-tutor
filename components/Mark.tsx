export function Mark({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 500 500" aria-hidden="true">
      <defs>
        <mask id="brand-cut-a" maskUnits="userSpaceOnUse" x="0" y="0" width="500" height="500">
          <rect width="500" height="500" fill="#fff" />
          <circle cx="315" cy="235" r="78" fill="#000" />
        </mask>
        <mask id="brand-cut-c1" maskUnits="userSpaceOnUse" x="0" y="0" width="500" height="500">
          <rect width="500" height="500" fill="#fff" />
          <circle cx="175" cy="248" r="122" fill="#000" />
        </mask>
        <mask id="brand-cut-c1a" maskUnits="userSpaceOnUse" x="0" y="0" width="500" height="500">
          <rect width="500" height="500" fill="#fff" />
          <circle cx="175" cy="248" r="122" fill="#000" />
          <circle cx="315" cy="235" r="78" fill="#000" />
        </mask>
      </defs>
      <circle cx="322" cy="258" r="105" fill="#4A3FA8" mask="url(#brand-cut-c1a)" />
      <circle cx="175" cy="248" r="122" fill="#6B5CE7" mask="url(#brand-cut-a)" />
      <circle cx="315" cy="235" r="78" fill="#F4A261" mask="url(#brand-cut-c1)" />
    </svg>
  );
}
