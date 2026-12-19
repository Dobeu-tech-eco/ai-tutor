export const THEME_STORAGE_KEY = "dobeu-theme";

export const DEFAULT_THEME = "system";

export type ThemeChoice = "light" | "dark" | "system";

export type ColorMode = "light" | "dark";

const THEME_CHOICES: readonly ThemeChoice[] = ["light", "dark", "system"];

export function readStoredTheme(value: string | null): ThemeChoice | null {
  if (value === null) return null;
  for (const choice of THEME_CHOICES) {
    if (value === choice) return choice;
  }
  return null;
}

/** A saved light or dark choice wins. System, or no saved choice, follows the OS. */
export function resolveColorMode(choice: ThemeChoice, prefersDark: boolean): ColorMode {
  switch (choice) {
    case "light":
    case "dark":
      return choice;
    case "system":
      return prefersDark ? "dark" : "light";
    default: {
      const unreachable: never = choice;
      return unreachable;
    }
  }
}

/**
 * Match Preferences before first paint. A valid URL choice takes priority,
 * including ?theme=system, which follows the OS even over a saved override.
 */
export const THEME_BOOT_SCRIPT = `(function(){
  var theme, saved;
  try { theme = new URLSearchParams(location.search).get("theme"); } catch {}
  try { saved = localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)}); } catch {}
  if (theme !== "light" && theme !== "dark" && theme !== "system") theme = saved;
  if (theme !== "light" && theme !== "dark") {
    theme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  document.documentElement.setAttribute("data-mode", theme);
})();`;
