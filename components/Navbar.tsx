"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { Mark } from "@/components/Mark";
import { headerShouldUnstick } from "@/lib/header-stick";

export default function Navbar({ showRoute = false }: { showRoute?: boolean }) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = () => {
      el.toggleAttribute(
        "data-unstick",
        headerShouldUnstick(el.getBoundingClientRect().height, window.innerHeight),
      );
    };
    const observer = new ResizeObserver(apply);
    observer.observe(el);
    window.addEventListener("resize", apply);
    apply();
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", apply);
    };
  }, []);

  return (
    <header ref={ref} className="site-head">
      <div className="wrap">
        <Link className="brand" href="/" aria-label="Learn with Dobeu, home">
          <Mark />
          Learn with Dobeu
        </Link>
        <a className="studio-link" href="https://dobeu.net/">dobeu.net</a>
      </div>
      {showRoute && (
        <div className="header-route" aria-hidden="true">
          <span className="header-route-fill" />
          {["hero", "session", "starting-points", "before-booking"].map((section) => (
            <span className="header-station" data-section={section} key={section} />
          ))}
        </div>
      )}
    </header>
  );
}
