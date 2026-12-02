const entries = [
  { name: "violet", x: -120, y: 24 },
  { name: "deep", x: 120, y: 60 },
  { name: "amber", x: 64, y: -128 },
];

let played = false;

export function playHandoffArrival() {
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
  if (played || reducedMotion.matches || navigation?.type !== "navigate" || !document.referrer) return;
  if (new URL(document.referrer).origin !== "https://dobeu.net") return;

  const mark = document.querySelector<SVGSVGElement>(".flow-mark svg");
  if (!mark) return;

  played = true;
  const scale = mark.getBoundingClientRect().width / 500;
  const easing = getComputedStyle(mark).getPropertyValue("--ease").trim();
  const animations = entries.flatMap(({ name, x, y }, index) => {
    const disc = mark.querySelector(`[data-arrival-disc="${name}"]`);
    return disc ? [disc.animate(
      { transform: [`translate(${x * scale}px, ${y * scale}px)`, "none"] },
      { duration: 240, delay: index * 20, easing, fill: "backwards" },
    )] : [];
  });

  const stop = () => {
    animations.forEach((animation) => animation.cancel());
    reducedMotion.removeEventListener("change", stop);
  };
  reducedMotion.addEventListener("change", stop);
  void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
    reducedMotion.removeEventListener("change", stop);
  });
  return stop;
}
