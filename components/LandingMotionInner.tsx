"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const EASE = "expo.out";

export default function LandingMotionInner() {
  useGSAP(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const drop = () => {
      root.classList.remove("m");
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
      gsap.set(".lp .rv, #flow .line, #flow .node i, #flow .txt, .lp .hero-visual", { clearProps: "all" });
    };
    const onReduce = (event: MediaQueryListEvent) => {
      if (event.matches) drop();
    };
    reduce.addEventListener("change", onReduce);
    if (reduce.matches) {
      root.classList.remove("m");
      return () => reduce.removeEventListener("change", onReduce);
    }
    root.classList.add("m");

    try {
      ScrollTrigger.batch(".lp .rv", {
        start: "top 88%",
        once: true,
        onEnter: (batch) => {
          gsap.to(batch, {
            opacity: 1,
            y: 0,
            duration: 0.24,
            ease: EASE,
            stagger: { each: 0.08, amount: Math.min(batch.length, 5) * 0.08 },
            overwrite: true,
          });
        },
      });

      const items = gsap.utils.toArray<HTMLElement>("#flow li");
      const lines = items
        .map((item) => item.querySelector<HTMLElement>(".line"))
        .filter((line): line is HTMLElement => line !== null);
      const dots = items.map((item) => item.querySelector<HTMLElement>(".node i"));
      const labels = items.map((item) => item.querySelector<HTMLElement>(".txt"));
      gsap.set(lines, { scaleY: 0 });
      gsap.set(
        dots.slice(1).filter((dot): dot is HTMLElement => dot !== null),
        { scale: 0, opacity: 0 },
      );
      gsap.set(
        labels.slice(1).filter((label): label is HTMLElement => label !== null),
        { opacity: 0 },
      );

      const desktop = window.matchMedia("(min-width: 960px)").matches;
      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: desktop
          ? { trigger: "#hero", start: "top top", end: "bottom bottom", scrub: 0.24 }
          : { trigger: "#flow", start: "top 82%", end: "bottom 45%", scrub: 0.24 },
      });
      lines.forEach((line, index) => {
        timeline.to(line, { scaleY: 1, duration: 1 }, index);
        const dot = dots[index + 1];
        const label = labels[index + 1];
        if (dot) timeline.to(dot, { scale: 1, opacity: 1, duration: 0.3 }, index + 0.8);
        if (label) timeline.to(label, { opacity: 1, duration: 0.4 }, index + 0.7);
      });

      const cleanPointer = attachPointer(labels);
      return () => {
        reduce.removeEventListener("change", onReduce);
        cleanPointer();
      };
    } catch {
      root.classList.remove("m");
      return () => reduce.removeEventListener("change", onReduce);
    }
  });

  return null;
}

function attachPointer(labels: Array<HTMLElement | null>) {
  if (!window.matchMedia("(pointer: fine)").matches) return () => {};
  const visual = document.querySelector<HTMLElement>(".lp .hero-visual");
  const hero = document.getElementById("hero");
  if (!visual || !hero) return () => {};
  const vx = gsap.quickTo(visual, "x", { duration: 0.32, ease: EASE });
  const vy = gsap.quickTo(visual, "y", { duration: 0.32, ease: EASE });
  const labelTo = labels.map((label) =>
    label
      ? [
          gsap.quickTo(label, "x", { duration: 0.32, ease: EASE }),
          gsap.quickTo(label, "y", { duration: 0.32, ease: EASE }),
        ]
      : null,
  );
  const onMove = (event: PointerEvent) => {
    const nx = event.clientX / window.innerWidth - 0.5;
    const ny = event.clientY / window.innerHeight - 0.5;
    vx(nx * 14);
    vy(ny * 10);
    labelTo.forEach((pair, index) => {
      if (!pair) return;
      pair[0](nx * (4 + index * 2));
      pair[1](ny * (3 + index));
    });
  };
  const onLeave = () => {
    vx(0);
    vy(0);
    labelTo.forEach((pair) => {
      if (!pair) return;
      pair[0](0);
      pair[1](0);
    });
  };
  hero.addEventListener("pointermove", onMove, { passive: true });
  hero.addEventListener("pointerleave", onLeave);
  return () => {
    hero.removeEventListener("pointermove", onMove);
    hero.removeEventListener("pointerleave", onLeave);
  };
}
