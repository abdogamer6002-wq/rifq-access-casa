import { Link, createFileRoute } from "@tanstack/react-router";

import { PlaceCard } from "@/components/rifq/place-bits";
import { Page, Toggle } from "@/components/rifq/ui";
import { useT } from "@/lib/rifq/i18n";
import { seo } from "@/lib/rifq/seo";
import { setDb, useDb } from "@/lib/rifq/store";

export const Route = createFileRoute("/favorites")({
  head: () => seo("Favoris — RIFQ", "Vos lieux accessibles enregistrés et les alertes de changement sur cet appareil."),
  component: FavoritesPage,
});

function FavoritesPage() {
  const { t } = useT();
  const ids = useDb("favorites");
  const alerts = useDb("favAlerts");
  const places = useDb("places").filter((p) => ids.includes(p.id));
  return (
    <Page title={t("nav_fav")}>
      <div className="card !py-1">
        <Toggle label={t("fav_alert")} hint={t("fav_alert_h")} checked={alerts} onChange={(v) => setDb("favAlerts", v)} />
      </div>
      {places.length === 0 ? (
        <div className="card space-y-3 text-center">
          <p className="text-ink-2">{t("fav_empty")}</p>
          <Link to="/map" className="btn btn-primary w-full">
            {t("explore_map")}
          </Link>
        </div>
      ) : (
        <ul className="space-y-2">
          {places.map((p) => (
            <li key={p.id}>
              <PlaceCard place={p} />
            </li>
          ))}
        </ul>
      )}
    </Page>
  );
}
