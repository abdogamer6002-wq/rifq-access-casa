import { Link, createFileRoute } from "@tanstack/react-router";

import { SERVICES, ServicePage } from "@/components/rifq/Services";
import { Page } from "@/components/rifq/ui";
import { useT } from "@/lib/rifq/i18n";
import { seo } from "@/lib/rifq/seo";

export const Route = createFileRoute("/services/$id")({
  head: ({ params }) => {
    const svc = SERVICES.find((s) => s.id === params.id);
    return seo(
      `${svc?.name ?? "Service"} — Aperçu Phase 2 RIFQ`,
      `Démonstration interactive ${svc?.name ?? "RIFQ"} : service inclusif à Casablanca, 0 DH de frais d'accès bénéficiaire.`,
    );
  },
  component: ServiceRoute,
});

function ServiceRoute() {
  const { id } = Route.useParams();
  const { t } = useT();
  const svc = SERVICES.find((s) => s.id === id);
  if (!svc) {
    return (
      <Page title={t("not_found")}>
        <Link to="/" search={{}} className="btn btn-primary w-full">
          {t("back_home")}
        </Link>
      </Page>
    );
  }
  return <ServicePage key={svc.id} id={svc.id} />;
}
