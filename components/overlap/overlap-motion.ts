type Point = readonly [number, number];
type Tone = "violet" | "amber" | "deep";
type Frame = Record<Tone, Point>;

const CENTER: Frame = { violet: [0, 0], amber: [0, 0], deep: [0, 0] };
const FRAMES: Frame[] = [
  CENTER,
  { violet: [11, 16], amber: [96, -95], deep: [116, 109] },
  { violet: [-92, 122], amber: [-67, 10], deep: [103, -93] },
  { violet: [-96, -113], amber: [110, 125], deep: [-68, -6] },
  { violet: [-47, -48], amber: [84, -54], deep: [67, 57] },
  { violet: [-32, -29], amber: [53, -36], deep: [42, 34] },
  { violet: [-15, -12], amber: [25, -17], deep: [21, 15] },
  CENTER,
];

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const ease = (value: number) => value * value * (3 - 2 * value);
const interpolate = (a: Point, b: Point, t: number): Point => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const translate = ([x, y]: Point) => `translate(${x.toFixed(2)} ${y.toFixed(2)})`;

export function startOverlapMotion(root: HTMLElement) {
  const dock = root.querySelector<HTMLElement>("[data-overlap-dock]");
  const chapters = root.querySelector<HTMLElement>("[data-overlap-chapters]");
  if (!dock || !chapters) return;
  const beats = Array.from(chapters.querySelectorAll<HTMLElement>("[data-overlap-beat]"));
  const orbs = Array.from(root.querySelectorAll<SVGGElement>("[data-overlap-orb]"));
  const cuts = Array.from(root.querySelectorAll<SVGCircleElement>("[data-overlap-cut]"));
  const highlights = Array.from(root.querySelectorAll<SVGPathElement>("[data-overlap-highlight]"));
  const wordmark = root.querySelector<HTMLElement>("[data-overlap-wordmark]");
  let positions: number[] = [];
  let previous = -1;
  let readingLine = 0;
  let observer: IntersectionObserver | undefined;
  let frame = 0;
  let visible = true;

  function draw() {
    frame = 0;
    if (!visible || !chapters || !dock) return;
    const localTop = chapters.getBoundingClientRect().top;
    const cursor = readingLine - localTop;
    const next = positions.findIndex((position) => position > cursor);
    const end = next === -1 ? positions.length - 1 : Math.max(1, next);
    const progress = end - 1 + clamp((cursor - positions[end - 1]) / Math.max(1, positions[end] - positions[end - 1]));
    if (Math.abs(progress - previous) < 0.001) return;
    previous = progress;
    const start = Math.min(FRAMES.length - 2, Math.max(0, Math.floor(progress)));
    const t = ease(progress - start);
    const offsets: Frame = {
      violet: interpolate(FRAMES[start].violet, FRAMES[start + 1].violet, t),
      amber: interpolate(FRAMES[start].amber, FRAMES[start + 1].amber, t),
      deep: interpolate(FRAMES[start].deep, FRAMES[start + 1].deep, t),
    };
    for (const orb of orbs) {
      orb.setAttribute("transform", translate(offsets[orb.dataset.overlapOrb as Tone]));
    }
    for (const cut of cuts) {
      const [owner, source] = cut.dataset.overlapCut!.split(":") as [Tone, Tone];
      cut.setAttribute("transform", translate([offsets[source][0] - offsets[owner][0], offsets[source][1] - offsets[owner][1]]));
    }
    const separation = Math.max(...Object.values(offsets).map(([x, y]) => Math.hypot(x, y)));
    for (const highlight of highlights) highlight.style.opacity = String(clamp(separation / 52) * 0.36);
    if (wordmark) wordmark.style.opacity = String(ease(clamp((progress - 6.25) / 0.75)));
  }

  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(draw);
  }

  function measure() {
    if (!chapters || !dock) return;
    const top = chapters.getBoundingClientRect().top;
    const stickyTop = parseFloat(getComputedStyle(dock).top) || 0;
    readingLine = innerWidth < 768
      ? Math.min(innerHeight * 0.8, Math.max(innerHeight * 0.55, stickyTop + dock.offsetHeight + 32))
      : Math.min(230, innerHeight * 0.33);
    const beatCenters = beats.map((beat) => {
      const box = beat.getBoundingClientRect();
      return box.top + box.height * 0.5 - top;
    });
    const start = readingLine - (stickyTop + top - root.getBoundingClientRect().top);
    positions = [Math.min(beatCenters[0] - 1, start), ...beatCenters];
    previous = -1;
    schedule();
  }

  const resize = typeof ResizeObserver === "undefined" ? undefined : new ResizeObserver(measure);
  resize?.observe(dock);
  resize?.observe(chapters);
  if (typeof IntersectionObserver !== "undefined") {
    observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      schedule();
    });
    observer.observe(root);
  }
  measure();
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", measure, { passive: true });

  return () => {
    window.removeEventListener("scroll", schedule);
    window.removeEventListener("resize", measure);
    resize?.disconnect();
    observer?.disconnect();
    cancelAnimationFrame(frame);
    for (const element of [...orbs, ...cuts]) element.removeAttribute("transform");
    for (const highlight of highlights) highlight.style.removeProperty("opacity");
    wordmark?.style.removeProperty("opacity");
  };
}
