import { createFileRoute } from "@tanstack/react-router";
import { Check, X } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, XAxis, YAxis } from "recharts";

import { Page } from "@/components/rifq/ui";
import { useT, type Key } from "@/lib/rifq/i18n";
import { diagnostic, goNoGo, kpis, type GoId } from "@/lib/rifq/logic";
import { seo } from "@/lib/rifq/seo";
import { useDb } from "@/lib/rifq/store";

export const Route = createFileRoute("/dashboard")({
  head: () =>
    seo("Tableau de bord KPIs & Jury — RIFQ", "Indicateurs en direct de la démo RIFQ, seuils GO / NO-GO, diagnostic B2G anonymisé et comparatif."),
  component: DashboardPage,
});

const GO_LABEL: Record<GoId, Key> = { wau: "g_wau", contrib: "g_contrib", csat: "g_csat", verified: "g_verified" };
const GO_UNIT: Record<GoId, string> = { wau: "", contrib: " %", csat: " / 5", verified: "" };
const SIMULATED = [
  ["DAU / MAU", "22 %"],
  ["Rétention J+7", "38 %"],
  ["Rétention J+30", "21 %"],
  ["Churn", "6 % / mois"],
  ["CAC", "350 DH"],
  ["CLV", "2 100 DH"],
  ["LTV : CAC", "6 : 1"],
  ["ARPU B2B", "220 DH / mois"],
] as const;
const COMPETITORS: { name: string; a: Key; b: Key }[] = [
  { name: "Woussoul", a: "cmp_woussoul_a", b: "cmp_woussoul_b" },
  { name: "Wheelmap", a: "cmp_wheelmap_a", b: "cmp_wheelmap_b" },
  { name: "AccessNow", a: "cmp_accessnow_a", b: "cmp_accessnow_b" },
  { name: "Google Maps", a: "cmp_gmaps_a", b: "cmp_gmaps_b" },
  { name: "RIFQ", a: "cmp_rifq_a", b: "cmp_rifq_b" },
];

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="card !rounded-2xl !p-3">
      <dd className="font-display text-2xl font-semibold">{value}</dd>
      <dt className="text-sm text-ink-2">{label}</dt>
    </div>
  );
}
const GRID = "grid grid-cols-[repeat(auto-fill,minmax(min(100%,8.5rem),1fr))] gap-2";

function DashboardPage() {
  const { t } = useT();
  const data = {
    places: useDb("places"),
    reports: useDb("reports"),
    reviews: useDb("reviews"),
    favorites: useDb("favorites"),
    scans: useDb("scans"),
    bookings: useDb("bookings"),
    surveys: useDb("surveys"),
  };
  const k = kpis(data);
  const rows = goNoGo(k);
  const diag = diagnostic(data.places).map((d) => ({ ...d, name: t(`d_${d.district}`) }));

  return (
    <Page title={t("dr_kpi")}>
      <section aria-labelledby="ctx-h" className="space-y-2">
        <h2 id="ctx-h" className="h2">
          {t("kp_ctx_h")}
        </h2>
        <dl className={GRID}>
          <Stat value="1 734 766" label={t("kp_pop")} />
          <Stat value="56,1 % / 43,9 %" label={t("kp_urban")} />
          <Stat value="8,9 %" label={t("kp_employed")} />
        </dl>
        <p className="text-sm text-ink-2">{t("kp_ctx_src")}</p>
      </section>

      <section aria-labelledby="live-h" className="space-y-2">
        <h2 id="live-h" className="h2">
          {t("kp_live_h")}
        </h2>
        <dl className={GRID}>
          <Stat value={k.venues} label={t("stat_venues")} />
          <Stat value={`${k.verifiedPct} %`} label={t("k_verified")} />
          <Stat value={k.reports} label={t("stat_reports")} />
          <Stat value={`${k.contributionPct} %`} label={t("g_contrib")} />
          <Stat value={k.favorites} label={t("nav_fav")} />
          <Stat value={k.scans} label={t("k_scans")} />
          <Stat value={k.bookings} label={t("k_bookings")} />
          <Stat value={k.csat === null ? "—" : `${k.csat} / 5`} label={t("g_csat")} />
          <Stat value={k.nps === null ? "—" : k.nps} label="NPS" />
        </dl>
      </section>

      <section aria-labelledby="go-h" className="space-y-2">
        <h2 id="go-h" className="h2">
          GO / NO-GO
        </h2>
        <ul className="space-y-2">
          {rows.map((r) => {
            const ratio = r.value === null ? 0 : Math.min(1, r.value / r.target);
            return (
              <li key={r.id} className="card space-y-2 !rounded-2xl !p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="min-w-0 font-medium">{t(GO_LABEL[r.id])}</p>
                  <p className={`flex items-center gap-1 font-bold ${r.ok ? "text-primary" : "text-error"}`}>
                    {r.ok ? <Check className="size-5" aria-hidden /> : <X className="size-5" aria-hidden />}
                    {r.ok ? "GO" : "NO-GO"}
                  </p>
                </div>
                <div className="h-3 overflow-hidden rounded-full border border-line bg-surface-2" aria-hidden>
                  <div className="h-full origin-left bg-primary rtl:origin-right" style={{ transform: `scaleX(${ratio})` }} />
                </div>
                <p className="text-sm text-ink-2">
                  {r.value === null ? t("no_data") : `${r.value}${GO_UNIT[r.id]}`} · {t("target", { v: `${r.target}${GO_UNIT[r.id]}` })}
                  {r.id === "wau" && ` · ${t("simulated")}`}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="sim-h" className="space-y-2">
        <h2 id="sim-h" className="h2">
          {t("kp_sim_h")}
        </h2>
        <dl className={GRID}>
          {SIMULATED.map(([label, value]) => (
            <Stat key={label} value={value} label={`${label} · ${t("simulated")}`} />
          ))}
        </dl>
      </section>

      <section aria-labelledby="b2g-h" className="space-y-2">
        <h2 id="b2g-h" className="h2">
          {t("kp_b2g_h")}
        </h2>
        <p className="text-ink-2">{t("kp_b2g_p")}</p>
        <div className="card h-64 !p-2" dir="ltr" aria-hidden>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={diag} margin={{ top: 8, right: 8, bottom: 0, left: -24 }}>
              <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" stroke="var(--text)" tick={{ fill: "var(--text)", fontSize: 14 }} />
              <YAxis allowDecimals={false} stroke="var(--text)" tick={{ fill: "var(--text)", fontSize: 14 }} />
              <Legend wrapperStyle={{ color: "var(--text)", fontSize: 14 }} />
              <Bar dataKey="ramp" name={t("cr_ramp")} fill="var(--primary)" isAnimationActive={false} />
              <Bar dataKey="elevator" name={t("cr_elevator")} fill="var(--alert)" isAnimationActive={false} />
              <Bar dataKey="toilets" name={t("cr_toilets")} fill="var(--text-secondary)" isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="card overflow-x-auto !p-2">
          <table>
            <caption className="p-2 text-start text-sm font-semibold">{t("kp_b2g_cap")}</caption>
            <thead>
              <tr>
                <th scope="col">{t("f_district")}</th>
                <th scope="col">{t("cr_ramp")}</th>
                <th scope="col">{t("cr_elevator")}</th>
                <th scope="col">{t("cr_toilets")}</th>
              </tr>
            </thead>
            <tbody>
              {diag.map((d) => (
                <tr key={d.district}>
                  <th scope="row">{d.name}</th>
                  <td>{d.ramp}</td>
                  <td>{d.elevator}</td>
                  <td>{d.toilets}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="cmp-h" className="space-y-2">
        <h2 id="cmp-h" className="h2">
          {t("kp_comp_h")}
        </h2>
        <ul className="space-y-2">
          {COMPETITORS.map((c) => (
            <li key={c.name} className="card !rounded-2xl !p-3">
              <h3 className="h3">{c.name}</h3>
              <p>{t(c.a)}</p>
              <p className="text-sm text-ink-2">{t(c.b)}</p>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  );
}
