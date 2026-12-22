import type * as Leaflet from "leaflet";
import { LocateFixed, Minus, Plus, SlidersHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { MAARIF_CENTER, PILOT_CENTER } from "@/lib/rifq/data";
import { useT } from "@/lib/rifq/i18n";
import type { Place, Status } from "@/lib/rifq/types";

// Shape AND glyph differ per reliability level, so markers never rely on colour alone.
const SHAPES: Record<Status, string> = {
  verified:
    '<circle cx="20" cy="20" r="17" fill="#23395B" stroke="#fff" stroke-width="3"/><path d="M20 10l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6z" fill="none" stroke="#fff" stroke-width="2.4" stroke-linejoin="round"/><path d="M16 19.5l3 3 5-5.5" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>',
  declared:
    '<rect x="4" y="4" width="32" height="32" rx="6" fill="#426A8C" stroke="#fff" stroke-width="3"/><circle cx="20" cy="13" r="2.4" fill="#fff"/><path d="M20 19v10" stroke="#fff" stroke-width="4" stroke-linecap="round"/>',
  to_confirm:
    '<path d="M20 4l17 31H3z" fill="#8A5A00" stroke="#fff" stroke-width="3" stroke-linejoin="round"/><path d="M20 15v9" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/><circle cx="20" cy="29.5" r="2.2" fill="#fff"/>',
};
const markerHtml = (s: Status) =>
  `<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true" focusable="false">${SHAPES[s]}</svg>`;

export default function PlaceMap({
  places,
  onSelect,
  onFilter,
  reduceMotion,
}: {
  places: Place[];
  onSelect: (id: string) => void;
  onFilter: () => void;
  reduceMotion: boolean;
}) {
  const { t, lang } = useT();
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<Leaflet.Map | null>(null);
  const layer = useRef<Leaflet.LayerGroup | null>(null);
  const lib = useRef<typeof Leaflet | null>(null);
  const select = useRef(onSelect);
  select.current = onSelect;
  const [ready, setReady] = useState(false);
  const animate = !reduceMotion;

  // Leaflet touches window at import time, so it is loaded in the browser only.
  useEffect(() => {
    let cancelled = false;
    void import("leaflet").then((mod) => {
      if (cancelled || !el.current) return;
      const L = mod.default;
      lib.current = L;
      const m = L.map(el.current, {
        center: PILOT_CENTER,
        zoom: 14,
        zoomControl: false,
        zoomAnimation: animate,
        fadeAnimation: animate,
        markerZoomAnimation: animate,
        inertia: animate,
      });
      L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      }).addTo(m);
      layer.current = L.layerGroup().addTo(m);
      map.current = m;
      setReady(true);
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
    // The map is created once; motion preferences are applied per action below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const L = lib.current;
    const group = layer.current;
    if (!ready || !L || !group) return;
    group.clearLayers();
    for (const p of places) {
      const label = `${p.name} — ${t(`st_${p.status}`)}`;
      const marker = L.marker([p.lat, p.lng], {
        icon: L.divIcon({ className: "rifq-marker", html: markerHtml(p.status), iconSize: [48, 48] }),
        title: label,
        keyboard: true,
      });
      marker.on("click", () => select.current(p.id));
      marker.addTo(group);
      const node = marker.getElement();
      node?.setAttribute("role", "button");
      node?.setAttribute("aria-label", label);
    }
    // t changes with lang
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, places, lang]);

  const controls = [
    { label: t("zoom_in"), icon: Plus, run: () => map.current?.zoomIn(1, { animate }) },
    { label: t("zoom_out"), icon: Minus, run: () => map.current?.zoomOut(1, { animate }) },
    { label: t("recenter"), icon: LocateFixed, run: () => map.current?.setView(MAARIF_CENTER, 15, { animate }) },
    { label: t("filter"), icon: SlidersHorizontal, run: onFilter },
  ];

  return (
    <div className="card relative overflow-hidden !p-0">
      <div ref={el} role="application" aria-label={t("map_label")} className="h-[min(58vh,440px)] w-full" />
      <div className="absolute end-2 top-2 z-[500] flex flex-col gap-2">
        {controls.map((c) => (
          <button
            key={c.label}
            type="button"
            aria-label={c.label}
            title={c.label}
            onClick={c.run}
            className="bar grid size-[48px] place-items-center rounded-2xl border border-line bg-surface text-ink shadow-md"
          >
            <c.icon className="size-6" aria-hidden />
          </button>
        ))}
      </div>
    </div>
  );
}
