import { createFileRoute } from "@tanstack/react-router";
import { Check, Clock, X, type LucideIcon } from "lucide-react";
import { useState } from "react";

import { SERVICES, TRANSPORT_STEPS, advanceStep } from "@/components/rifq/Services";
import { Btn, Page, Stepper } from "@/components/rifq/ui";
import { useUi } from "@/components/rifq/ui-context";
import { useT } from "@/lib/rifq/i18n";
import { seo } from "@/lib/rifq/seo";
import { setDb, useDb } from "@/lib/rifq/store";
import type { Booking } from "@/lib/rifq/types";

export const Route = createFileRoute("/bookings")({
  head: () => seo("Mes réservations Phase 2 — RIFQ", "Toutes vos réservations de démonstration RIFQ Sign, Family, Care, Health et Transport."),
  component: BookingsPage,
});

const ICON: Record<Booking["status"], LucideIcon> = { confirmed: Check, requested: Clock, cancelled: X };

function BookingsPage() {
  const { t } = useT();
  const ui = useUi();
  const bookings = useDb("bookings");
  const [asking, setAsking] = useState<string | null>(null);
  const label = (b: Booking) => SERVICES.find((s) => s.id === b.service)?.name ?? t("dr_pro");

  const cancel = (id: string) => {
    setDb("bookings", (list) => list.map((b) => (b.id === id ? { ...b, status: "cancelled" as const } : b)));
    setAsking(null);
    ui.announce(t("bk_cancelled"));
  };

  return (
    <Page title={t("dr_bookings")}>
      {bookings.length === 0 && <p className="card text-ink-2">{t("bk_empty")}</p>}
      <ul className="space-y-3">
        {bookings.map((b) => {
          const Icon = ICON[b.status];
          return (
            <li key={b.id} className="card space-y-2">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink-2">{label(b)}</p>
                  <h2 className="h3">{b.title}</h2>
                </div>
                <span className="pill">
                  <Icon aria-hidden />
                  {t(`bs_${b.status}`)}
                </span>
              </div>
              <p className="text-sm text-ink-2">{b.detail}</p>
              <p className="font-semibold">{b.price === null ? t("no_fee") : `${b.price} DH`}</p>
              {b.service === "transport" && b.status !== "cancelled" && (
                <>
                  <Stepper steps={TRANSPORT_STEPS.map((k) => t(k))} current={b.step ?? 0} />
                  <Btn className="w-full" disabled={(b.step ?? 0) >= 3} onClick={() => advanceStep(b.id)}>
                    {t("advance_step")}
                  </Btn>
                </>
              )}
              {asking === b.id ? (
                <div role="alertdialog" aria-label={t("bk_cancel_q")} className="space-y-2 rounded-2xl border border-line p-3">
                  <p className="font-semibold">{t("bk_cancel_q")}</p>
                  <div className="flex flex-wrap gap-2">
                    <Btn variant="danger" className="flex-1" autoFocus onClick={() => cancel(b.id)}>
                      {t("bk_yes")}
                    </Btn>
                    <Btn className="flex-1" onClick={() => setAsking(null)}>
                      {t("bk_no")}
                    </Btn>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Btn className="flex-1" onClick={ui.survey}>
                    {t("give_feedback")}
                  </Btn>
                  {b.status !== "cancelled" && (
                    <Btn variant="danger" className="flex-1" onClick={() => setAsking(b.id)}>
                      {t("bk_cancel")}
                    </Btn>
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </Page>
  );
}
