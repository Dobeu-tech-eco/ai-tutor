"use client";

import { useEffect } from "react";

/** Keep page padding in sync with the live consent banner height. */
export function CookieBannerSpace() {
  useEffect(() => {
    const root = document.documentElement;
    const apply = () => {
      const el = document.querySelector<HTMLElement>("[data-testid=cookie-banner], .cookie-banner");
      const height = el ? el.getBoundingClientRect().height : 0;
      if (height > 0) {
        root.style.setProperty("--cookie-banner-space", `${Math.ceil(height + 16)}px`);
      } else {
        root.style.removeProperty("--cookie-banner-space");
      }
    };
    const resize = new ResizeObserver(apply);
    const attach = () => {
      const el = document.querySelector(".cookie-banner");
      if (el) resize.observe(el);
      apply();
    };
    const mutations = new MutationObserver(attach);
    mutations.observe(document.body, { childList: true, subtree: true });
    attach();
    window.addEventListener("resize", apply);
    return () => {
      mutations.disconnect();
      resize.disconnect();
      window.removeEventListener("resize", apply);
      root.style.removeProperty("--cookie-banner-space");
    };
  }, []);
  return null;
}
