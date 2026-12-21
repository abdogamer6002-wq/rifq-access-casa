import { createFileRoute } from "@tanstack/react-router";
import { Info, QrCode } from "lucide-react";
import { useState } from "react";

import { PlaceSelect } from "@/components/rifq/PlaceSelect";
import { Banner, Btn, Field, Page } from "@/components/rifq/ui";
import { useUi } from "@/components/rifq/ui-context";
import { AUDIT_TIERS } from "@/lib/rifq/data";
import { useT } from "@/lib/rifq/i18n";
import { seo } from "@/lib/rifq/seo";
import { setDb, today, uid, useDb } from "@/lib/rifq/store";

export const Route = createFileRoute("/pro")({
  head: () => seo("Espace Pro B2B & QR Code — RIFQ", "Audits d'accessibilité, kit QR Code phygital et aperçu SaaS pour les établissements de Casablanca."),
  component: ProPage,
});

function ProPage() {
  const { t } = useT();
  const ui = useUi();
  const places = useDb("places");
  const scans = useDb("scans");
  const reviews = useDb("reviews");
  const [pick, setPick] = useState("p1");

  const order = (n: 1 | 2 | 3, amount: number) =>
    ui.pay({
      label: t(`tier${n}_t`),
      amount,
      onPaid: () => {
        setDb("bookings", (b) => [
          { id: uid(), service: "b2b", title: t(`tier${n}_t`), detail: today(), price: amount, status: "confirmed", createdAt: today() },
          ...b,
        ]);
        ui.announce(t("booked"));
      },
    });

  const stats = [
    { n: places.length, label: t("stat_venues") },
    { n: places.filter((p) => p.status === "verified").length, label: t("stat_verified") },
    { n: Object.values(scans).reduce((a, x) => a + x, 0), label: t("k_scans") },
    { n: reviews.length, label: t("reviews_h") },
  ];

  return (
    <Page title={t("dr_pro")} intro={t("pro_intro")}>
      <section aria-labelledby="audit-h" className="space-y-3">
        <h2 id="audit-h" className="h2">
          {t("pro_audit_h")}
        </h2>
        <ul className="space-y-3">
          {([1, 2, 3] as const).map((n) => {
            const amount = AUDIT_TIERS[n - 1] ?? 0;
            return (
              <li key={n} className="card space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="h3 min-w-0">{t(`tier${n}_t`)}</h3>
                  <p className="font-semibold">{amount} DH</p>
                </div>
                <p className="text-ink-2">{t(`tier${n}_p`)}</p>
                <Btn variant="primary" className="w-full" onClick={() => order(n, amount)}>
                  {t("order")}
                </Btn>
              </li>
            );
          })}
        </ul>
        <p className="text-sm text-ink-2">{t("pro_audit_note")}</p>
      </section>

      <section aria-labelledby="qr-h" className="card space-y-3">
        <h2 id="qr-h" className="h2">
          {t("pro_qr_h")}
        </h2>
        <Field label={t("pick_place")}>{(f) => <PlaceSelect id={f.id} value={pick} onChange={setPick} />}</Field>
        <Btn variant="primary" className="w-full" onClick={() => ui.qr(pick)}>
          <QrCode aria-hidden />
          {t("qr_btn")}
        </Btn>
      </section>

      <section aria-labelledby="saas-h" className="space-y-2">
        <h2 id="saas-h" className="h2">
          {t("pro_saas_h")}
        </h2>
        <Banner tone="alert" icon={<Info />}>
          {t("pro_saas_p")}
        </Banner>
      </section>

      <section aria-labelledby="stats-h" className="space-y-2">
        <h2 id="stats-h" className="h2">
          {t("pro_stats_h")}
        </h2>
        <dl className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,8rem),1fr))] gap-2">
          {stats.map((s) => (
            <div key={s.label} className="card !rounded-2xl !p-3">
              <dd className="font-display text-2xl font-semibold">{s.n}</dd>
              <dt className="text-sm text-ink-2">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>
    </Page>
  );
}
