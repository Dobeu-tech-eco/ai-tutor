"use client";

import { useEffect, useState } from "react";
import { playHandoffArrival } from "./HandoffArrival";

export function LandingMotion() {
  const [Inner, setInner] = useState<React.ComponentType | null>(null);

  useEffect(() => {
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
        import("./LandingMotionInner")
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
