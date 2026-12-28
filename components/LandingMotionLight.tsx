"use client";

// The same picture as LandingMotionInner with browser APIs only, no GSAP.
// Off unless NEXT_PUBLIC_TUTOR_LIGHT_MOTION is "1". Keep the two in step.
import { useEffect } from "react";

const SCRUB_MS = 240;
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
const clamp = (value: number) => Math.min(1, Math.max(0, value));
// GSAP's "expo" ease-out, so scroll smoothing lands the same way.
const expoOut = (t: number) => {
  const p = 1 - t;
  return 1 - (2 ** (10 * (p - 1)) * p + p ** 6 * (1 - p));
};

export default function LandingMotionLight() {
  useEffect(() => startLandingMotion(), []);
  return null;
}

function startLandingMotion() {
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const desktop = matchMedia("(min-width: 960px)");
  const pointer = matchMedia("(pointer: fine)");
  const queries = [motion, desktop, pointer];
  let stop: (() => void) | undefined;
  const restart = () => {
    stop?.();
    stop = motion.matches ? setup(desktop.matches, pointer.matches) : undefined;
  };
  queries.forEach((query) => query.addEventListener("change", restart));
  restart();
  return () => {
    queries.forEach((query) => query.removeEventListener("change", restart));
    stop?.();
  };
}

/** Values that glide to a new target. One frame loop, idle when nothing moves. */
function createTweens() {
  const active = new Set<() => boolean>();
  let frame = 0;
  const tick = () => {
    frame = 0;
    active.forEach((step) => {
      if (step()) active.delete(step);
    });
    if (active.size) frame = requestAnimationFrame(tick);
  };
  return {
    create(apply: (value: number) => void) {
      let value = 0;
      let from = 0;
      let to = 0;
      let began = 0;
      const step = () => {
        const t = clamp((performance.now() - began) / SCRUB_MS);
        value = from + (to - from) * expoOut(t);
        apply(value);
        return t === 1;
      };
      return {
        to(target: number) {
          if (target === to) return;
          from = value;
          to = target;
          began = performance.now();
          active.add(step);
          frame ||= requestAnimationFrame(tick);
        },
        jump(target: number) {
          value = from = to = target;
          active.delete(step);
          apply(value);
        },
      };
    },
    stop() {
      cancelAnimationFrame(frame);
      active.clear();
    },
  };
}

function setup(desktop: boolean, finePointer: boolean) {
  const tweens = createTweens();
  const header = setupHeader(tweens);
  const workflow = setupWorkflow(tweens, desktop, finePointer);
  const stopReveal = setupReveal();
  const parts = [header, workflow].flatMap((part) => part ?? []);

  const onScroll = () => parts.forEach((part) => part.scroll());
  // Layout changed: measure again and land on the new position at once.
  const onResize = () => parts.forEach((part) => part.measure());
  parts.forEach((part) => part.measure(true));
  addEventListener("scroll", onScroll, { passive: true });
  addEventListener("resize", onResize, { passive: true });
  // Content height can change without a window resize. The first report is the current size.
  let seen = false;
  const observer = new ResizeObserver(() => {
    if (seen) onResize();
    seen = true;
  });
  observer.observe(document.body);

  return () => {
    removeEventListener("scroll", onScroll);
    removeEventListener("resize", onResize);
    observer.disconnect();
    tweens.stop();
    stopReveal();
    parts.forEach((part) => part.clean());
  };
}

function setupReveal() {
  const animations: Animation[] = [];
  const observer = new IntersectionObserver((entries) => {
    // Includes blocks already above the line, such as after a jump to #book.
    const entered = entries.flatMap((entry) => (
      entry.boundingClientRect.top <= (entry.rootBounds?.bottom ?? 0) ? [entry] : []
    ));
    entered.forEach((entry, index) => {
      observer.unobserve(entry.target);
      animations[animations.length] = entry.target.animate(
        { transform: ["translateY(12px)", "none"] },
        { duration: SCRUB_MS, delay: (index % 5) * 80, easing: EASE, fill: "backwards" },
      );
    });
  }, { rootMargin: "0px 0px -12% 0px" });
  document.querySelectorAll(".lp .rv").forEach((item) => observer.observe(item));
  return () => {
    observer.disconnect();
    animations.forEach((animation) => animation.cancel());
  };
}

type Tweens = ReturnType<typeof createTweens>;

function setupHeader(tweens: Tweens) {
  const route = document.querySelector<HTMLElement>(".header-route");
  const fill = route?.querySelector<HTMLElement>(".header-route-fill");
  if (!route || !fill) return;

  const stations = Array.from(route.querySelectorAll<HTMLElement>("[data-section]"));
  const sections = stations.map((station) => document.getElementById(station.dataset.section ?? ""));
  let positions: number[] = [];
  let range = 0;
  const tween = tweens.create((progress) => {
    fill.style.transform = `scaleX(${progress})`;
    stations.forEach((station, index) => station.toggleAttribute("data-passed", progress >= (positions[index] ?? 0)));
  });
  const progress = () => (range > 0 ? clamp(scrollY / range) : 0);

  return {
    measure(first = false) {
      range = document.documentElement.scrollHeight - innerHeight;
      const headerHeight = route.parentElement?.offsetHeight ?? 0;
      positions = sections.map((section) => (
        section && range > 0 ? clamp((section.getBoundingClientRect().top + scrollY - headerHeight) / range) : 0
      ));
      stations.forEach((station, index) => {
        station.style.setProperty("--station-position", `${(positions[index] ?? 0) * 100}%`);
      });
      if (first) {
        tween.jump(0);
        tween.to(progress());
      } else {
        tween.jump(progress());
      }
    },
    scroll: () => tween.to(progress()),
    clean() {
      fill.style.removeProperty("transform");
      stations.forEach((station) => {
        station.style.removeProperty("--station-position");
        station.removeAttribute("data-passed");
      });
    },
  };
}

function setupWorkflow(tweens: Tweens, desktop: boolean, finePointer: boolean) {
  const hero = document.getElementById("hero");
  const flow = document.getElementById("flow");
  const art = flow?.querySelector<HTMLElement>(".flow-art");
  const mark = art?.querySelector<HTMLElement>(".flow-mark");
  const discs = art?.querySelector<SVGSVGElement>(".flow-discs");
  if (!hero || !flow || !art || !mark || !discs) return;

  const paths = Array.from(flow.querySelectorAll<SVGPathElement>(".flow-route path"));
  const lengths = paths.map((path) => path.getTotalLength());
  const circles = Array.from(discs.querySelectorAll("circle"));
  const labels = Array.from(flow.querySelectorAll(".flow-labels li"));
  let markSize = 0;
  let routeHeight = 0;
  let start = 0;
  let end = 0;
  let station = -1;

  const tween = tweens.create((progress) => {
    const pathProgress = progress * paths.length;
    const current = Math.round(pathProgress);
    if (current !== station) {
      station = current;
      flow.setAttribute("data-active", "");
      labels.forEach((label, index) => label.toggleAttribute("data-current", index === station));
    }

    const separation = Math.min(clamp(progress / 0.12), clamp((1 - progress) / 0.12));
    mark.style.opacity = String(1 - separation);
    discs.style.opacity = String(separation);
    const markX = progress < 0.5 ? 0 : markSize * 0.14;
    const markY = progress < 0.5 ? 0 : routeHeight * 0.75;
    mark.style.transform = `translate(calc(-50% + ${markX}px), calc(-50% + ${markY}px))`;

    // Lengths on an SVG shape are viewBox units, even when written in px.
    const unit = discs.viewBox.baseVal.width / markSize;
    const offsets = [-0.10, 0, 0.10];
    circles.forEach((circle, index) => {
      const distance = clamp(progress + (offsets[index] ?? 0) * separation) * paths.length;
      const segment = Math.min(Math.floor(distance), paths.length - 1);
      const point = paths[segment]!.getPointAtLength(lengths[segment]! * (distance - segment));
      const x = point.x / 100 * markSize - markSize / 2 + (index - 1) * markSize * 0.13 * separation;
      const y = point.y / 320 * routeHeight - markSize / 2;
      circle.style.transform = `translate(${x * unit}px, ${y * unit}px)`;
    });
  });
  const progress = () => clamp((scrollY - start) / Math.max(1, end - start));

  const move = { x: 0, y: 0 };
  const place = () => {
    art.style.transform = `translate(${move.x}px, ${move.y}px)`;
  };
  const moveX = tweens.create((value) => { move.x = value; place(); });
  const moveY = tweens.create((value) => { move.y = value; place(); });
  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    moveX.to((event.clientX / innerWidth - 0.5) * 20);
    moveY.to((event.clientY / innerHeight - 0.5) * 12);
  };
  const onLeave = () => {
    moveX.to(0);
    moveY.to(0);
  };
  if (finePointer) {
    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", onLeave);
  }

  return {
    measure(first = false) {
      markSize = Number.parseFloat(getComputedStyle(discs).width);
      routeHeight = flow.clientHeight;
      const box = (desktop ? hero : flow).getBoundingClientRect();
      start = box.top + scrollY - (desktop ? 0 : innerHeight * 0.82);
      end = box.bottom + scrollY - innerHeight * (desktop ? 1 : 0.7);
      station = -1;
      if (first) {
        tween.jump(0);
        tween.to(progress());
      } else {
        tween.jump(progress());
      }
    },
    scroll: () => tween.to(progress()),
    clean() {
      hero.removeEventListener("pointermove", onMove);
      hero.removeEventListener("pointerleave", onLeave);
      flow.removeAttribute("data-active");
      labels.forEach((label) => label.removeAttribute("data-current"));
      art.removeAttribute("style");
      mark.removeAttribute("style");
      discs.removeAttribute("style");
      circles.forEach((circle) => circle.removeAttribute("style"));
    },
  };
}
