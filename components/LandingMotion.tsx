"use client";

import { useEffect, useState } from "react";
import { playHandoffArrival } from "./HandoffArrival";

export function LandingMotion() {
  const [Inner, setInner] = useState<React.ComponentType | null>(null);

  useEffect(() => {
    let active = true;
    let frame = 0;
    let stopArrival: (() => void) | undefined;
    const firstFrame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        stopArrival = playHandoffArrival();
        import("./LandingMotionInner")
          .then((module) => {
            if (active) setInner(() => module.default);
          })
          .catch(() => {
            // The server-rendered labels and mark remain visible.
          });
      });
    });

    return () => {
      active = false;
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(frame);
      stopArrival?.();
    };
  }, []);

  return Inner ? <Inner /> : null;
}
