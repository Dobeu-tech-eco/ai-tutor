"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import styles from "./overlap.module.css";

const PLAYBACK_MEDIA = "(prefers-reduced-motion: no-preference) and (min-width: 340px) and (min-height: 540px)";

type Controller = typeof import("./overlap-motion");

export default function OverlapPlayback({ visual, children }: { visual: ReactNode; children: ReactNode }) {
  const [canPlay, setCanPlay] = useState(false);
  const [controller, setController] = useState<Controller | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const root = useRef<HTMLElement>(null);
  const focusStaticSteps = useRef(false);
  const loadingRequest = useRef(false);
  const playing = controller !== null;

  useEffect(() => {
    const media = window.matchMedia(PLAYBACK_MEDIA);
    const syncPreference = () => {
      const allowed = media.matches && CSS.supports("position", "sticky");
      if (!allowed && root.current?.dataset.playing === "true") {
        focusStaticSteps.current = true;
        setController(null);
      }
      setCanPlay(allowed);
    };
    syncPreference();
    media.addEventListener("change", syncPreference);
    return () => media.removeEventListener("change", syncPreference);
  }, []);

  useEffect(() => {
    if (controller && root.current) {
      root.current.scrollIntoView({ behavior: "instant", block: "start" });
      return controller.startOverlapMotion(root.current);
    }
    if (focusStaticSteps.current) {
      focusStaticSteps.current = false;
      const steps = document.getElementById("overlap-static-steps");
      steps?.focus({ preventScroll: true });
      steps?.scrollIntoView({ behavior: "instant", block: "start" });
    }
  }, [controller]);

  async function togglePlayback() {
    if (playing) {
      focusStaticSteps.current = true;
      setController(null);
      return;
    }
    if (loadingRequest.current) return;
    loadingRequest.current = true;
    setLoading(true);
    setLoadFailed(false);
    const initialHash = location.hash;
    const initialScroll = window.scrollY;
    try {
      const animation = await import("./overlap-motion");
      if (
        root.current && window.matchMedia(PLAYBACK_MEDIA).matches &&
        location.hash === initialHash && Math.abs(window.scrollY - initialScroll) < 120
      ) {
        setController(animation);
      }
    } catch {
      setLoadFailed(true);
    } finally {
      loadingRequest.current = false;
      setLoading(false);
    }
  }

  return (
    <section ref={root} className={styles.story} aria-labelledby="overlap-heading" data-playing={playing}>
      <div className={styles.dock} data-overlap-dock>
        <div className={styles.controls}>
          <button
            className={`${styles.play} ds-btn-ghost`}
            data-ready={canPlay}
            type="button"
            aria-busy={loading}
            onClick={togglePlayback}
          >
            {playing ? "Skip animation" : loading ? "Loading story…" : "Play the story"}
          </button>
          <a className={styles.booking} href="#book">Request a 1-on-1 session</a>
          {playing && <p className={styles.hint}>Scroll to move through the story. Scroll back to retrace it.</p>}
          {loadFailed && <p className={styles.hint} role="status">The animation couldn&apos;t load. You can still read the story below.</p>}
        </div>
        {visual}
      </div>
      <div className={styles.chapters} data-overlap-chapters>{children}</div>
    </section>
  );
}
