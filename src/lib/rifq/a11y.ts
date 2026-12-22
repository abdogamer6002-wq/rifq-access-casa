import { useSyncExternalStore } from "react";

import { useDb } from "./store";

export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (cb) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", cb);
      return () => m.removeEventListener("change", cb);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}

/** Resolves the saved accessibility settings against the system preferences. */
export function useA11y() {
  const s = useDb("settings");
  const sysDark = useMedia("(prefers-color-scheme: dark)");
  const sysContrast = useMedia("(prefers-contrast: more)");
  const sysTransparency = useMedia("(prefers-reduced-transparency: reduce)");
  const sysMotion = useMedia("(prefers-reduced-motion: reduce)");
  const theme: "light" | "dark" = s.theme === "system" ? (sysDark ? "dark" : "light") : s.theme;
  return {
    theme,
    hc: Boolean(s.hc || sysContrast),
    reduceTransparency: Boolean(s.reduceTransparency || sysTransparency),
    reduceMotion: Boolean(s.reduceMotion || sysMotion),
    scale: s.textScale,
    spacing: s.comfortSpacing,
  };
}
