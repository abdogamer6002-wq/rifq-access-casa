import { Link, createFileRoute } from "@tanstack/react-router";

import { RifqLogo } from "@/components/rifq/RifqLogo";
import { Page } from "@/components/rifq/ui";
import { useT } from "@/lib/rifq/i18n";
import { seo } from "@/lib/rifq/seo";

export const Route = createFileRoute("/about")({
  head: () => seo("À propos & partenaires — RIFQ", "RIFQ est un projet étudiant de l'EST-Casablanca (Groupe 8) pour une ville inclusive, avec ses catégories de partenaires."),
  component: AboutPage,
});

function AboutPage() {
  const { t } = useT();
  return (
    <Page title={t("dr_about")}>
      <div className="card py-6">
        <RifqLogo />
      </div>
      <div className="card space-y-2">
        <p>{t("about_p")}</p>
        <p className="font-semibold">{t("about_team")}</p>
      </div>
      <section aria-labelledby="par-h" className="card space-y-2">
        <h2 id="par-h" className="h2">
          {t("partners_h")}
        </h2>
        <ul className="list-disc space-y-1 ps-5">
          {([1, 2, 3, 4] as const).map((n) => (
            <li key={n}>{t(`par_${n}`)}</li>
          ))}
        </ul>
        <p className="text-sm text-ink-2">{t("partners_note")}</p>
      </section>
      <Link to="/help" className="btn btn-secondary w-full">
        {t("dr_help")}
      </Link>
    </Page>
  );
}
