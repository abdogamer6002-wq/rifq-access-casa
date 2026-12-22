import { Link, createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, ChevronRight, ExternalLink, MapPin, Sparkles, UserRound } from "lucide-react";

import { AccountPage } from "@/components/rifq/AccountPage";
import { SERVICES, ServicePage } from "@/components/rifq/Services";
import { useT } from "@/lib/rifq/i18n";
import { seo } from "@/lib/rifq/seo";
import { useDb } from "@/lib/rifq/store";

interface HomeSearch {
  view?: string;
}

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): HomeSearch => {
    const view = typeof search["view"] === "string" ? search["view"] : undefined;
    return view ? { view } : {};
  },
  head: () =>
    seo(
      "RIFQ — Ensemble vers une ville inclusive",
      "Super-app d'accessibilité et de mobilité inclusive à Casablanca : carte vérifiée de Maârif, Gautier et du centre-ville, signalements et services Phase 2.",
    ),
  component: Home,
});

/** Decorative pilot-zone illustration: streets plus the three marker shapes. No text. */
function MapArt() {
  return (
    <svg
      viewBox="0 0 320 120"
      className="h-28 w-full rounded-2xl"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      focusable="false"
    >
      <rect width="320" height="120" fill="var(--brand-navy)" />
      <g stroke="var(--brand-blue)" strokeWidth="10" fill="none" strokeLinecap="round">
        <path d="M-10 86C60 70 110 96 170 70s110-30 170-14" />
        <path d="M60-10c8 46-6 80 14 140M210-10c-10 50 18 86 4 140" />
      </g>
      <g stroke="var(--brand-mist)" strokeWidth="2" fill="none" opacity="0.7">
        <path d="M-10 40h340M120-10v140M270-10v140" />
      </g>
      <circle
        cx="84"
        cy="54"
        r="13"
        fill="var(--brand-gold)"
        stroke="var(--brand-on)"
        strokeWidth="3"
      />
      <rect x="158" y="26" width="24" height="24" rx="5" fill="var(--brand-on)" />
      <path
        d="M244 62l15 26h-30z"
        fill="var(--brand-gold)"
        stroke="var(--brand-on)"
        strokeWidth="3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Home() {
  const { t } = useT();
  const places = useDb("places");
  const reports = useDb("reports");
  const { view } = Route.useSearch();
  const service = SERVICES.find((item) => item.id === view);
  if (view === "account") return <AccountPage />;
  if (service) return <ServicePage key={service.id} id={service.id} />;

  const stats = [
    { n: places.length, label: t("stat_venues") },
    { n: places.filter((p) => p.status === "verified").length, label: t("stat_verified") },
    { n: reports.length, label: t("stat_reports") },
  ];

  return (
    <div className="space-y-4 pt-4">
      <h1 className="sr-only">RIFQ — {t("slogan")}</h1>
      <div className="flex flex-wrap gap-2">
        <span className="pill">
          <MapPin aria-hidden />
          Casablanca · Maârif / Gautier
        </span>
        <span className="pill">
          <BadgeCheck aria-hidden />
          {t("free_access")}
        </span>
      </div>
      <Link to="/assistant" className="btn btn-secondary w-full !justify-start">
        <Sparkles aria-hidden />
        <span className="min-w-0 flex-1 text-start">{t("assistant")}</span>
        <ChevronRight className="rtl:rotate-180" aria-hidden />
      </Link>
      <Link to="/" search={{ view: "account" }} className="btn btn-secondary w-full !justify-start">
        <UserRound aria-hidden />
        <span className="min-w-0 flex-1 text-start">{t("dr_account")}</span>
        <ChevronRight className="rtl:rotate-180" aria-hidden />
      </Link>

      <section aria-labelledby="place-h" className="card space-y-3">
        <MapArt />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="place-h" className="h2">
            RIFQ Place
          </h2>
          <span className="pill">
            <BadgeCheck aria-hidden />
            {t("phase1_tag")}
          </span>
        </div>
        <p className="text-ink-2">{t("place_sum")}</p>
        <dl className="grid grid-cols-3 gap-2 text-center">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl bg-surface-2 p-2 hc:border-2 hc:border-line">
              <dd className="font-display text-2xl font-semibold">{s.n}</dd>
              <dt className="text-sm text-ink-2">{s.label}</dt>
            </div>
          ))}
        </dl>
        <Link to="/map" className="btn btn-primary w-full">
          {t("explore_map")}
        </Link>
      </section>

      <h2 className="h3">{t("services_h")}</h2>
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,9.5rem),1fr))] gap-3">
        {SERVICES.map((s) => (
          <li key={s.id}>
            <a
              href={`/?view=${s.id}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${s.name} — ${t("open_new_tab")}`}
              className="card flex h-full flex-col gap-2"
            >
              <span className="grid size-11 place-items-center rounded-2xl bg-surface-2 text-primary hc:border-2 hc:border-line">
                <s.icon className="size-6" aria-hidden />
              </span>
              <span className="flex items-center gap-1 h3">
                {s.name}
                <ExternalLink className="size-4" aria-hidden />
              </span>
              <span className="pill self-start">{t("phase2_tag")}</span>
              <span className="text-sm text-ink-2">{t(s.sum)}</span>
            </a>
          </li>
        ))}
      </ul>
      <p className="text-sm text-ink-2">{t("home_note")}</p>
    </div>
  );
}
