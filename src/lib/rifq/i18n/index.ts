import { useMemo } from "react";

import { useDb } from "../store";
import type { Lang } from "../types";
import { ar } from "./ar";
import { ary } from "./ary";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { zgh } from "./zgh";

export type Key = keyof typeof fr;
export type Dict = Record<Key, string>;
type Vars = Record<string, string | number>;

const DICTS: Record<Lang, Dict> = { fr, ar, ary, en, es, zgh };

export const LANGS: { id: Lang; label: string; short: string }[] = [
  { id: "fr", label: "Français", short: "FR" },
  { id: "ar", label: "العربية", short: "ع" },
  { id: "ary", label: "الدارجة", short: "دا" },
  { id: "en", label: "English", short: "EN" },
  { id: "es", label: "Español", short: "ES" },
  { id: "zgh", label: "ⵜⴰⵎⴰⵣⵉⵖⵜ", short: "ⵜⵉⴼ" },
];

export const isRtl = (lang: Lang): boolean => lang === "ar" || lang === "ary";

export function translate(lang: Lang, key: Key, vars?: Vars): string {
  let out = DICTS[lang][key];
  if (vars) for (const [k, v] of Object.entries(vars)) out = out.replaceAll(`{${k}}`, String(v));
  return out;
}

export function useT() {
  const lang = useDb("settings").lang;
  return useMemo(
    () => ({
      lang,
      dir: isRtl(lang) ? ("rtl" as const) : ("ltr" as const),
      t: (key: Key, vars?: Vars) => translate(lang, key, vars),
    }),
    [lang],
  );
}
