import { createFileRoute } from "@tanstack/react-router";
import { Download, ShieldCheck, Trash2 } from "lucide-react";
import { useState } from "react";

import { ConsentToggles } from "@/components/rifq/Consent";
import { Banner, Btn, ConfirmDialog, Page } from "@/components/rifq/ui";
import { useUi } from "@/components/rifq/ui-context";
import { useT } from "@/lib/rifq/i18n";
import { seo } from "@/lib/rifq/seo";
import { getDb, resetAll, setDb, useDb } from "@/lib/rifq/store";

export const Route = createFileRoute("/privacy")({
  head: () =>
    seo("Confidentialité & Loi 09-08 — RIFQ", "Consentements granulaires, export JSON et suppression de vos données locales, conformément à la loi 09-08 / CNDP."),
  component: PrivacyPage,
});

function PrivacyPage() {
  const { t } = useT();
  const ui = useUi();
  const consent = useDb("consent");
  const [confirm, setConfirm] = useState(false);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(getDb(), null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "rifq-mes-donnees.json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    ui.announce(t("pv_exported"));
  };

  return (
    <Page title={t("dr_privacy")} intro={t("pv_intro")}>
      <Banner tone="ok" icon={<ShieldCheck />}>
        <p className="font-semibold">Privacy by Design</p>
        <p>{t("pv_pledge")}</p>
        <p className="mt-1">{t("pledge")}</p>
      </Banner>
      <h2 className="h2">{t("ob3_title")}</h2>
      <ConsentToggles value={consent} onChange={(c) => setDb("consent", c)} />
      <Btn variant="primary" className="w-full" onClick={exportJson}>
        <Download aria-hidden />
        {t("pv_export")}
      </Btn>
      <Btn variant="danger" className="w-full" onClick={() => setConfirm(true)}>
        <Trash2 aria-hidden />
        {t("pv_delete")}
      </Btn>
      <ConfirmDialog
        open={confirm}
        title={t("pv_delete")}
        message={t("pv_delete_q")}
        confirmLabel={t("confirm")}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          resetAll(false);
          setConfirm(false);
          ui.announce(t("pv_deleted"));
          ui.openOnboarding();
        }}
      />
    </Page>
  );
}
