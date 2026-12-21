import { RotateCcw } from "lucide-react";

import { useA11y } from "@/lib/rifq/a11y";
import { LANGS, useT } from "@/lib/rifq/i18n";
import { defaults, setDb, useDb } from "@/lib/rifq/store";
import type { Settings, TextScale } from "@/lib/rifq/types";

import { Btn, Segmented, Toggle } from "./ui";
import { useUi } from "./ui-context";

const SCALES: TextScale[] = [100, 115, 130, 150, 200];

/** WCAG settings panel shared by onboarding, the drawer route and the profile. */
export function A11ySettings() {
  const { t } = useT();
  const ui = useUi();
  const s = useDb("settings");
  const a = useA11y();
  const set = (patch: Partial<Settings>) => setDb("settings", (prev) => ({ ...prev, ...patch }));

  return (
    <div className="space-y-4">
      <section className="card space-y-2">
        <h2 className="h3">{t("language")}</h2>
        <Segmented
          label={t("language")}
          value={s.lang}
          onChange={(lang) => set({ lang })}
          options={LANGS.map((l) => ({ value: l.id, label: l.label }))}
        />
      </section>
      <section className="card space-y-2">
        <h2 className="h3">{t("text_size")}</h2>
        <Segmented
          label={t("text_size")}
          value={s.textScale}
          onChange={(textScale) => set({ textScale })}
          options={SCALES.map((v) => ({ value: v, label: `${v} %` }))}
        />
        <Toggle label={t("spacing")} hint={t("spacing_h")} checked={s.comfortSpacing} onChange={(comfortSpacing) => set({ comfortSpacing })} />
      </section>
      <section className="card space-y-2">
        <h2 className="h3">{t("theme")}</h2>
        <Segmented
          label={t("theme")}
          value={s.theme}
          onChange={(theme) => set({ theme })}
          options={[
            { value: "system" as const, label: t("theme_system") },
            { value: "light" as const, label: t("theme_light") },
            { value: "dark" as const, label: t("theme_dark") },
          ]}
        />
        <Toggle label={t("hc")} hint={t("hc_h")} checked={a.hc} onChange={(hc) => set({ hc })} />
        <Toggle label={t("rt")} hint={t("rt_h")} checked={a.reduceTransparency} onChange={(reduceTransparency) => set({ reduceTransparency })} />
        <Toggle label={t("rm")} hint={t("rm_h")} checked={a.reduceMotion} onChange={(reduceMotion) => set({ reduceMotion })} />
        <p className="text-sm text-ink-2">{t("follows_system")}</p>
      </section>
      <Btn
        className="w-full"
        onClick={() => {
          const d = defaults().settings;
          set({ ...d, lang: s.lang, frame: s.frame });
          ui.announce(t("a11y_reset_done"));
        }}
      >
        <RotateCcw aria-hidden />
        {t("reset")}
      </Btn>
    </div>
  );
}
