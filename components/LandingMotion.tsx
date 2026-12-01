"use client";

import { useEffect, useLayoutEffect, useState } from "react";

/**
 * Loads GSAP after hydration so it stays off the LCP path.
 * If the chunk fails, drop the motion class so nothing stays hidden.
 */
export function LandingMotion() {
  const [Inner, setInner] = useState<React.ComponentType | null>(null);

  useLayoutEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.documentElement.classList.toggle("m", !reduce);
  }, []);

  useEffect(() => {
    let alive = true;
    import("./LandingMotionInner")
      .then((mod) => {
        if (alive) setInner(() => mod.default);
      })
      .catch(() => {
        document.documentElement.classList.remove("m");
      });
    return () => {
      alive = false;
    };
  }, []);

  return Inner ? <Inner /> : null;
}
