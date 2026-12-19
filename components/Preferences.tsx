"use client";

import { useEffect, useState } from "react";
import { DEFAULT_THEME, readStoredTheme, resolveColorMode, THEME_STORAGE_KEY, type ThemeChoice } from "@/lib/theme";
import { isDNT } from "@/hooks/use-cookie-consent";

export default function Preferences() {
  const [choice, setChoice] = useState<ThemeChoice | null>(null);
  const [canManage, setCanManage] = useState(false);

  useEffect(() => {
    function load() {
      const query = readStoredTheme(new URLSearchParams(location.search).get("theme"));
      let saved = null;
      try {
        saved = readStoredTheme(localStorage.getItem(THEME_STORAGE_KEY));
      } catch { /* Storage is optional. */ }
      setChoice(query ?? saved ?? DEFAULT_THEME);
    }

    function sync(event: StorageEvent) {
      if (event.key === THEME_STORAGE_KEY || event.key === null) load();
    }

    load();
    setCanManage(!isDNT());
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);

  useEffect(() => {
    if (!choice) return;
    const system = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      document.documentElement.dataset.mode = resolveColorMode(choice, system.matches);
    };
    apply();
    if (choice !== "system") return;
    system.addEventListener("change", apply);
    return () => system.removeEventListener("change", apply);
  }, [choice]);

  function change(value: string) {
    const next = readStoredTheme(value) ?? DEFAULT_THEME;
    setChoice(next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch { /* Keep the in-memory choice for this visit. */ }
    const url = new URL(location.href);
    if (url.searchParams.has("theme")) {
      url.searchParams.delete("theme");
      history.replaceState(history.state, "", url);
    }
  }

  return (
    <div className="preferences">
      <label>
        Appearance
        <select value={choice ?? DEFAULT_THEME} onChange={(event) => change(event.target.value)}>
          <option value="system">System</option>
          <option value="light">Light</option>
          <option value="dark">Dark</option>
        </select>
      </label>
      {canManage && (
        <button type="button" onClick={() => window.openCookiePreferences?.()}>
          Cookie preferences
        </button>
      )}
    </div>
  );
}
