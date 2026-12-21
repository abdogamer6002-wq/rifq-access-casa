import { createFileRoute } from "@tanstack/react-router";
import { Info, Search, SlidersHorizontal } from "lucide-react";
import { Suspense, lazy, useEffect, useRef, useState, type ReactNode } from "react";

import { PlaceCard, StatusBadge } from "@/components/rifq/place-bits";
import { PlaceSheet } from "@/components/rifq/PlaceSheet";
import { Banner, Btn, Chip, Modal, Page, Segmented } from "@/components/rifq/ui";
import { useA11y } from "@/lib/rifq/a11y";
import { CATS, CRITS, DISTRICTS, STATUSES } from "@/lib/rifq/data";
import { useT } from "@/lib/rifq/i18n";
import { filterPlaces } from "@/lib/rifq/logic";
import { seo } from "@/lib/rifq/seo";
import { useDb } from "@/lib/rifq/store";
import type { Crit } from "@/lib/rifq/types";

const PlaceMap = lazy(() => import("@/components/rifq/PlaceMap"));

interface MapSearch {
  view?: "list";
  q?: string;
  cat?: string;
  rel?: string;
  crit?: string;
  district?: string;
  profile?: "1";
  place?: string;
}
type Patch = { [K in keyof MapSearch]?: MapSearch[K] | undefined };

export const Route = createFileRoute("/map")({
  validateSearch: (s: Record<string, unknown>): MapSearch => {
    const out: MapSearch = {};
    const str = (k: string): string | undefined => {
      const v = s[k];
      return typeof v === "string" && v ? v : typeof v === "number" ? String(v) : undefined;
    };
    if (s["view"] === "list") out.view = "list";
    if (str("profile") === "1") out.profile = "1";
    for (const k of ["q", "cat", "rel", "crit", "district", "place"] as const) {
      const v = str(k);
      if (v) out[k] = v;
    }
    return out;
  },
  head: () =>
    seo(
      "Carte des lieux accessibles — RIFQ Place",
      "Carte et liste des lieux de Maârif, Gautier et du centre-ville de Casablanca avec leurs critères d'accessibilité.",
    ),
  component: MapPage,
});

function MapPage() {
  const { t } = useT();
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const places = useDb("places");
  const mobility = useDb("profile");
  const { reduceMotion } = useA11y();
  const [showFilters, setShowFilters] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  const set = (patch: Patch) =>
    void navigate({
      to: ".",
      replace: true,
      search: (prev) => {
        const next: Record<string, string> = {};
        for (const [k, v] of Object.entries({ ...prev, ...patch })) if (v) next[k] = v;
        return next as MapSearch;
      },
    });

  const crit = (search.crit ?? "").split(",").filter((c): c is Crit => CRITS.some((x) => x === c));
  const filters = {
    q: search.q ?? "",
    cat: CATS.find((c) => c === search.cat) ?? null,
    rel: STATUSES.find((c) => c === search.rel) ?? null,
    district: DISTRICTS.find((c) => c === search.district) ?? null,
    crit,
    profile: search.profile === "1" && mobility !== null,
  };
  const results = filterPlaces(places, filters, mobility);
  const active = places.find((p) => p.id === search.place);
  const list = search.view === "list";
  const activeCount =
    crit.length + [filters.cat, filters.rel, filters.district].filter(Boolean).length + (filters.profile ? 1 : 0);

  useEffect(() => {
    if (showFilters) panel.current?.focus();
  }, [showFilters]);

  return (
    <Page title={t("map_title")}>
      <Banner tone="alert" icon={<Info />}>
        {t("demo_banner")}
      </Banner>

      <div className="relative">
        <label htmlFor="place-search" className="sr-only">
          {t("search_label")}
        </label>
        <Search className="pointer-events-none absolute start-3.5 top-1/2 size-5 -translate-y-1/2 text-ink-2" aria-hidden />
        <input
          id="place-search"
          type="search"
          className="field !ps-11"
          placeholder={t("search_label")}
          value={filters.q}
          onChange={(e) => set({ q: e.target.value || undefined })}
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Segmented
          label={t("view_label")}
          value={list ? "list" : "map"}
          onChange={(v) => set({ view: v === "list" ? "list" : undefined })}
          options={[
            { value: "map", label: t("view_map") },
            { value: "list", label: t("view_list") },
          ]}
        />
        <Btn aria-expanded={showFilters} onClick={() => setShowFilters((v) => !v)} className="!rounded-full">
          <SlidersHorizontal aria-hidden />
          {t("filter")}
          {activeCount > 0 && ` (${activeCount})`}
        </Btn>
      </div>

      {showFilters && (
        <div ref={panel} tabIndex={-1} role="region" aria-label={t("filter")} className="card space-y-3">
          <FilterRow label={t("f_district")}>
            {DISTRICTS.map((d) => (
              <Chip key={d} pressed={filters.district === d} onClick={() => set({ district: filters.district === d ? undefined : d })}>
                {t(`d_${d}`)}
              </Chip>
            ))}
          </FilterRow>
          <FilterRow label={t("f_cat")}>
            {CATS.map((c) => (
              <Chip key={c} pressed={filters.cat === c} onClick={() => set({ cat: filters.cat === c ? undefined : c })}>
                {t(`cat_${c}`)}
              </Chip>
            ))}
          </FilterRow>
          <FilterRow label={t("f_rel")}>
            {STATUSES.map((s) => (
              <Chip key={s} pressed={filters.rel === s} onClick={() => set({ rel: filters.rel === s ? undefined : s })}>
                {t(`st_${s}`)}
              </Chip>
            ))}
          </FilterRow>
          <FilterRow label={t("f_crit")}>
            {CRITS.map((c) => {
              const on = crit.includes(c);
              const next = on ? crit.filter((x) => x !== c) : [...crit, c];
              return (
                <Chip key={c} pressed={on} onClick={() => set({ crit: next.join(",") || undefined })}>
                  {t(`cr_${c}`)}
                </Chip>
              );
            })}
          </FilterRow>
          <FilterRow label={t("f_profile")}>
            <Chip pressed={filters.profile} disabled={mobility === null} onClick={() => set({ profile: filters.profile ? undefined : "1" })}>
              {mobility ? t(`mo_${mobility}`) : t("f_profile_none")}
            </Chip>
          </FilterRow>
          <Btn
            variant="ghost"
            onClick={() => set({ cat: undefined, rel: undefined, crit: undefined, district: undefined, profile: undefined, q: undefined })}
          >
            {t("f_clear")}
          </Btn>
        </div>
      )}

      <p role="status" className="font-medium">
        {t("results_n", { n: results.length })}
      </p>

      {list ? (
        results.length === 0 ? (
          <p className="card text-ink-2">{t("no_results")}</p>
        ) : (
          <ul className="space-y-2">
            {results.map((p) => (
              <li key={p.id}>
                <PlaceCard place={p} onOpen={() => set({ place: p.id })} />
              </li>
            ))}
          </ul>
        )
      ) : (
        <>
          <Suspense fallback={<div className="card grid h-[min(58vh,440px)] place-items-center text-ink-2">{t("loading")}</div>}>
            <PlaceMap
              places={results}
              reduceMotion={reduceMotion}
              onSelect={(id) => set({ place: id })}
              onFilter={() => setShowFilters(true)}
            />
          </Suspense>
          <ul className="flex flex-wrap gap-x-4 gap-y-1" aria-label={t("f_rel")}>
            {STATUSES.map((s) => (
              <li key={s}>
                <StatusBadge status={s} />
              </li>
            ))}
          </ul>
          <Btn className="w-full" onClick={() => set({ view: "list" })}>
            {t("see_list")}
          </Btn>
        </>
      )}

      <Modal open={Boolean(active)} onClose={() => set({ place: undefined })} title={active?.name ?? ""}>
        {active && <PlaceSheet place={active} />}
      </Modal>
    </Page>
  );
}

function FilterRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-1 text-sm font-semibold">{label}</p>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
