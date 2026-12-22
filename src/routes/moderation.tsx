import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { ReportCard } from "@/components/rifq/ReportCard";
import { Btn, Page, Segmented } from "@/components/rifq/ui";
import { useUi } from "@/components/rifq/ui-context";
import { cloudCopy } from "@/lib/rifq/cloud-copy";
import { useT } from "@/lib/rifq/i18n";
import { seo } from "@/lib/rifq/seo";
import { moderateReport, useCloudSync, useDb } from "@/lib/rifq/store";
import type { Report } from "@/lib/rifq/types";

export const Route = createFileRoute("/moderation")({
  head: () => seo("File de modération — RIFQ", "Validez ou rejetez les signalements d'obstacles de la zone pilote de Casablanca."),
  component: ModerationPage,
});

function ModerationPage() {
  const { t, lang } = useT();
  const ui = useUi();
  const cloud = useCloudSync();
  const reports = useDb("reports");
  const [tab, setTab] = useState<Report["status"]>("pending");
  const list = reports.filter((r) => r.status === tab);
  const count = (s: Report["status"]) => reports.filter((r) => r.status === s).length;
  const act = (id: string, action: "verify" | "declare" | "reject") => {
    moderateReport(id, action);
    ui.announce(t("mod_done"));
  };

  if (cloud.configured && cloud.role !== "admin") {
    return <Page title={t("dr_moderation")}><p className="card" role="status">{cloudCopy(lang).adminOnly}</p></Page>;
  }

  return (
    <Page title={t("dr_moderation")} intro={t("mod_intro")}>
      <Segmented
        label={t("dr_moderation")}
        value={tab}
        onChange={setTab}
        options={[
          { value: "pending" as const, label: `${t("tab_pending")} (${count("pending")})` },
          { value: "approved" as const, label: `${t("tab_approved")} (${count("approved")})` },
          { value: "rejected" as const, label: `${t("tab_rejected")} (${count("rejected")})` },
        ]}
      />
      {list.length === 0 && <p className="card text-ink-2">{t("mod_empty")}</p>}
      <ul className="space-y-3">
        {list.map((r) => (
          <ReportCard key={r.id} report={r}>
            {r.status === "pending" && (
              <div className="flex flex-wrap gap-2 pt-1">
                {r.placeId && (
                  <>
                    <Btn variant="primary" className="flex-1" onClick={() => act(r.id, "verify")}>
                      {t("mod_verify")}
                    </Btn>
                    <Btn className="flex-1" onClick={() => act(r.id, "declare")}>
                      {t("mod_declare")}
                    </Btn>
                  </>
                )}
                {!r.placeId && (
                  <Btn variant="primary" className="flex-1" onClick={() => act(r.id, "declare")}>
                    {t("mod_approve")}
                  </Btn>
                )}
                <Btn variant="danger" className="flex-1" onClick={() => act(r.id, "reject")}>
                  {t("mod_reject")}
                </Btn>
              </div>
            )}
          </ReportCard>
        ))}
      </ul>
    </Page>
  );
}
