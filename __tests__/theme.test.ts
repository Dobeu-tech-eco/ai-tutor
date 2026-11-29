import { describe, expect, it } from "vitest";
import {
  DEFAULT_THEME,
  THEME_BOOT_SCRIPT,
  THEME_STORAGE_KEY,
  readStoredTheme,
  resolveColorMode,
} from "@/lib/theme";

describe("theme default", () => {
  it("defaults to system", () => {
    expect(DEFAULT_THEME).toBe("system");
  });

  it("ignores missing and unknown stored values", () => {
    expect(readStoredTheme(null)).toBeNull();
    expect(readStoredTheme("")).toBeNull();
    expect(readStoredTheme("auto")).toBeNull();
  });

  it("keeps a saved light, dark, or system choice", () => {
    expect(readStoredTheme("light")).toBe("light");
    expect(readStoredTheme("dark")).toBe("dark");
    expect(readStoredTheme("system")).toBe("system");
  });

  it("lets a saved light or dark choice win over the system preference", () => {
    expect(resolveColorMode("light", true)).toBe("light");
    expect(resolveColorMode("dark", false)).toBe("dark");
  });

  it("follows prefers-color-scheme when the choice is system", () => {
    expect(resolveColorMode("system", true)).toBe("dark");
    expect(resolveColorMode("system", false)).toBe("light");
  });
});

describe("theme boot script", () => {
  function boot(saved: string | null, prefersDark: boolean) {
    const modes: string[] = [];
    const window = {
      matchMedia: () => ({ matches: prefersDark }),
    };
    const localStorage = {
      getItem: (key: string) => {
        expect(key).toBe(THEME_STORAGE_KEY);
        return saved;
      },
    };
    const document = {
      documentElement: {
        setAttribute: (name: string, value: string) => {
          expect(name).toBe("data-mode");
          modes.push(value);
        },
      },
    };
    const run = new Function("window", "localStorage", "document", THEME_BOOT_SCRIPT);
    run(window, localStorage, document);
    return modes;
  }

  it("follows the system scheme when nothing is saved", () => {
    expect(boot(null, true)).toEqual(["dark"]);
    expect(boot(null, false)).toEqual(["light"]);
  });

  it("follows the system scheme when the saved choice is system", () => {
    expect(boot("system", true)).toEqual(["dark"]);
    expect(boot("system", false)).toEqual(["light"]);
  });

  it("uses a saved light or dark choice", () => {
    expect(boot("light", true)).toEqual(["light"]);
    expect(boot("dark", false)).toEqual(["dark"]);
  });

  it("treats an unknown stored value like no choice", () => {
    expect(boot("auto", false)).toEqual(["light"]);
  });
});
