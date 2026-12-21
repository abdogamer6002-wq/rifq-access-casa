import { Link, createFileRoute } from "@tanstack/react-router";

import { ReportCard } from "@/components/rifq/ReportCard";
import { Page } from "@/components/rifq/ui";
import { useT } from "@/lib/rifq/i18n";
import { seo } from "@/lib/rifq/seo";
import { useDb } from "@/lib/rifq/store";

export const Route = createFileRoute("/my-reports")({
  head: () => seo("Mes signalements — RIFQ", "Suivez l'état de modération des obstacles que vous avez signalés."),
  component: MyReportsPage,
});

function MyReportsPage() {
  const { t } = useT();
  const mine = useDb("reports").filter((r) => r.mine);
  return (
    <Page title={t("dr_reports")}>
      {mine.length === 0 && <p className="card text-ink-2">{t("myrep_empty")}</p>}
      <ul className="space-y-3">
        {mine.map((r) => (
          <ReportCard key={r.id} report={r} />
        ))}
      </ul>
      <Link to="/report" className="btn btn-primary w-full">
        {t("report_obstacle")}
      </Link>
    </Page>
  );
}
