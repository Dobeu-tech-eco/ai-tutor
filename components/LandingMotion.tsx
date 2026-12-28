"use client";

import { useEffect, useState } from "react";
import { playHandoffArrival } from "./HandoffArrival";

// Both builds draw the same picture; the flag swaps GSAP for browser APIs.
const loadInner = process.env.NEXT_PUBLIC_TUTOR_LIGHT_MOTION === "1"
  ? () => import("./LandingMotionLight")
  : () => import("./LandingMotionInner");

export function LandingMotion() {
  const [Inner, setInner] = useState<React.ComponentType | null>(null);

  useEffect(() => {
    // Optional extras, off by default. The CSS does the work, reduced motion included.
    if (process.env.NEXT_PUBLIC_TUTOR_MOTION_IDEAS === "1") {
      document.documentElement.dataset.motionIdeas = "";
      void import("@/app/motion.css");
    }
    let active = true;
    let frame = 0;
    let stopArrival: (() => void) | undefined;
    // Avoid downloading the motion bundle until motion is allowed.
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const allowArrival = !preference.matches;
    const loadMotion = () => {
      if (frame || preference.matches) return;
      preference.removeEventListener("change", loadMotion);
      frame = requestAnimationFrame(() => {
        if (allowArrival) stopArrival = playHandoffArrival();
        loadInner()
          .then((module) => {
            if (active) setInner(() => module.default);
          })
          .catch(() => {
            // The server-rendered labels and mark remain visible.
          });
      });
    };
    const firstFrame = requestAnimationFrame(loadMotion);
    preference.addEventListener("change", loadMotion);

    return () => {
      preference.removeEventListener("change", loadMotion);
      active = false;
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(frame);
      stopArrival?.();
    };
  }, []);

  return Inner ? <Inner /> : null;
}
