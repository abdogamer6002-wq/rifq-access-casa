import { Accessibility, Baby, CircleHelp, Footprints } from "lucide-react";

import { useT } from "@/lib/rifq/i18n";
import { setDb, useDb } from "@/lib/rifq/store";
import type { Consent, Mobility } from "@/lib/rifq/types";

import { Btn, RadioCards, Toggle } from "./ui";

/** Granular Law 09-08 / CNDP consent switches (controlled). */
export function ConsentToggles({ value, onChange }: { value: Consent; onChange: (c: Consent) => void }) {
  const { t } = useT();
  return (
    <div className="card group !py-1">
      <Toggle label={t("cs_geo")} hint={t("cs_geo_h")} checked={value.geo} onChange={(geo) => onChange({ ...value, geo })} />
      <Toggle label={t("cs_stats")} hint={t("cs_stats_h")} checked={value.stats} onChange={(stats) => onChange({ ...value, stats })} />
      <Toggle label={t("cs_notif")} hint={t("cs_notif_h")} checked={value.notif} onChange={(notif) => onChange({ ...value, notif })} />
    </div>
  );
}

/** Optional mobility profile (4 options) saved straight to the store. */
export function MobilityPicker() {
  const { t } = useT();
  const profile = useDb("profile");
  return (
    <div className="space-y-2">
      <RadioCards<Mobility>
        legend={t("ob2_title")}
        value={profile}
        onChange={(m) => setDb("profile", m)}
        options={[
          { value: "wheelchair", label: t("mo_wheelchair"), icon: <Accessibility aria-hidden /> },
          { value: "walking", label: t("mo_walking"), icon: <Footprints aria-hidden /> },
          { value: "stroller", label: t("mo_stroller"), icon: <Baby aria-hidden /> },
          { value: "other", label: t("mo_other"), icon: <CircleHelp aria-hidden /> },
        ]}
      />
      {profile && (
        <Btn variant="ghost" onClick={() => setDb("profile", null)}>
          {t("clear_choice")}
        </Btn>
      )}
    </div>
  );
}
