"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const scrub = 0.24;
const clamp = gsap.utils.clamp(0, 1);

export default function LandingMotionInner() {
  useGSAP(() => {
    const media = gsap.matchMedia();
    media.add(
      {
        motion: "(prefers-reduced-motion: no-preference)",
        desktop: "(min-width: 960px)",
        pointer: "(pointer: fine)",
      },
      (context) => {
        if (!context.conditions?.motion) return;
        const cleanHeader = setupHeader();
        const cleanWorkflow = setupWorkflow(context.conditions.desktop, context.conditions.pointer);

        const reveal = context.add("reveal", (items: Element[]) => {
          // Transform only: do not fade ink-72/ink-62 text (AC-29 contrast).
          gsap.fromTo(items.slice(0, 5), { y: 12 }, {
            y: 0,
            duration: 0.24,
            stagger: 0.08,
            ease: "expo.out",
            clearProps: "transform",
          });
        });
        ScrollTrigger.batch(".lp .rv", {
          start: "top 88%",
          once: true,
          batchMax: 5,
          onEnter: (items) => reveal(items),
        });

        return () => {
          cleanHeader?.();
          cleanWorkflow?.();
        };
      },
    );
    return () => media.revert();
  }, []);

  return null;
}

function setupHeader() {
  const route = document.querySelector<HTMLElement>(".header-route");
  const fill = route?.querySelector<HTMLElement>(".header-route-fill");
  if (!route || !fill) return;

  const stations = Array.from(route.querySelectorAll<HTMLElement>("[data-section]"));
  const sections = stations.map((station) => document.getElementById(station.dataset.section ?? ""));
  let positions: number[] = [];
  const readPositions = () => {
    const range = ScrollTrigger.maxScroll(window);
    const headerHeight = route.parentElement?.offsetHeight ?? 0;
    positions = sections.map((section) => (
      section && range > 0 ? clamp((section.getBoundingClientRect().top + scrollY - headerHeight) / range) : 0
    ));
    stations.forEach((station, index) => {
      station.style.setProperty("--station-position", `${positions[index] * 100}%`);
    });
  };
  readPositions();

  const update = (progress: number) => {
    stations.forEach((station, index) => station.toggleAttribute("data-passed", progress >= positions[index]));
  };
  update(0);
  gsap.fromTo(fill, { scaleX: 0 }, {
    scaleX: 1,
    ease: "none",
    scrollTrigger: { start: 0, end: "max", scrub, onRefresh: readPositions },
    onUpdate() {
      update(this.progress());
    },
  });
  return () => stations.forEach((station) => {
    station.style.removeProperty("--station-position");
    station.removeAttribute("data-passed");
  });
}

function setupWorkflow(desktop: boolean, finePointer: boolean) {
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
  const playhead = { progress: 0 };
  let markSize = Number.parseFloat(getComputedStyle(discs).width);
  let routeHeight = flow.clientHeight;
  let station = -1;

  const draw = () => {
    const progress = playhead.progress;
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
      const distance = clamp(progress + offsets[index] * separation) * paths.length;
      const segment = Math.min(Math.floor(distance), paths.length - 1);
      const point = paths[segment].getPointAtLength(lengths[segment] * (distance - segment));
      const x = point.x / 100 * markSize - markSize / 2 + (index - 1) * markSize * 0.13 * separation;
      const y = point.y / 320 * routeHeight - markSize / 2;
      circle.style.transform = `translate(${x * unit}px, ${y * unit}px)`;
    });
  };

  gsap.to(playhead, {
    progress: 1,
    ease: "none",
    onUpdate: draw,
    scrollTrigger: {
      ...(desktop
        ? { trigger: hero, start: "top top", end: "bottom bottom" }
        : { trigger: flow, start: "top 82%", end: "bottom 70%" }),
      scrub,
      onRefresh: () => {
        markSize = Number.parseFloat(getComputedStyle(discs).width);
        routeHeight = flow.clientHeight;
        draw();
      },
    },
  });

  const moveX = gsap.quickTo(art, "x", { duration: scrub, ease: "expo.out" });
  const moveY = gsap.quickTo(art, "y", { duration: scrub, ease: "expo.out" });
  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "touch") return;
    moveX((event.clientX / innerWidth - 0.5) * 20);
    moveY((event.clientY / innerHeight - 0.5) * 12);
  };
  const onLeave = () => {
    moveX(0);
    moveY(0);
  };
  if (finePointer) {
    hero.addEventListener("pointermove", onMove, { passive: true });
    hero.addEventListener("pointerleave", onLeave);
  }

  return () => {
    hero.removeEventListener("pointermove", onMove);
    hero.removeEventListener("pointerleave", onLeave);
    flow.removeAttribute("data-active");
    labels.forEach((label) => label.removeAttribute("data-current"));
    mark.removeAttribute("style");
    discs.removeAttribute("style");
    circles.forEach((circle) => circle.removeAttribute("style"));
  };
}
