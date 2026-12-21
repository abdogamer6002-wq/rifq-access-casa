import { Link } from "@tanstack/react-router";
import { Check, CircleHelp, DoorOpen, ExternalLink, Heart, Navigation, QrCode, Star, TriangleAlert, X } from "lucide-react";
import { useState, type FormEvent } from "react";

import { CRITS } from "@/lib/rifq/data";
import { useT } from "@/lib/rifq/i18n";
import { setDb, today, toggleFavorite, uid, useDb } from "@/lib/rifq/store";
import type { CritVal, Place } from "@/lib/rifq/types";

import { PlaceThumb, StatusBadge } from "./place-bits";
import { Banner, Btn, Field, RadioCards, Stars } from "./ui";
import { useUi } from "./ui-context";

const VAL_ICON: Record<CritVal, typeof Check> = { yes: Check, no: X, unknown: CircleHelp };
const VAL_TONE: Record<CritVal, string> = { yes: "text-primary", no: "text-error", unknown: "text-ink-2" };

export function PlaceSheet({ place }: { place: Place }) {
  const { t } = useT();
  const ui = useUi();
  const fav = useDb("favorites").includes(place.id);
  const alerts = useDb("reports").filter((r) => r.placeId === place.id && r.status !== "rejected");
  const reviews = useDb("reviews").filter((r) => r.placeId === place.id);
  const [stars, setStars] = useState<number | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (stars === null) {
      setError(true);
      return;
    }
    setDb("reviews", (r) => [{ id: uid(), placeId: place.id, stars, text: text.trim(), createdAt: today() }, ...r]);
    setStars(null);
    setText("");
    setError(false);
    ui.announce(t("review_saved"));
  };

  return (
    <div className="space-y-4 pb-4">
      <div className="flex items-center gap-3">
        <PlaceThumb cat={place.cat} className="size-16" />
        <div className="min-w-0 text-sm text-ink-2">
          <p>
            {t(`cat_${place.cat}`)} · {t(`d_${place.district}`)}
          </p>
          <p>{place.address}</p>
        </div>
      </div>

      <Banner tone={place.status === "verified" ? "ok" : place.status === "declared" ? "info" : "alert"} icon={<span />}>
        <StatusBadge status={place.status} />
        <p>{t("verified_on", { date: place.verifiedAt })}</p>
        <p className="text-ink-2">{t("demo_data")}</p>
      </Banner>

      <p>{t(`note_${place.note}`)}</p>

      <section aria-labelledby="crit-h" className="space-y-2">
        <h3 id="crit-h" className="h3">
          {t("criteria_h")}
        </h3>
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,9.5rem),1fr))] gap-2">
          {CRITS.map((c) => {
            const v = place.criteria[c];
            const Icon = VAL_ICON[v];
            return (
              <li key={c} className="card !rounded-2xl !p-3">
                <p className="text-sm font-medium">{t(`cr_${c}`)}</p>
                <p className={`flex items-center gap-1 font-semibold ${VAL_TONE[v]}`}>
                  <Icon className="size-4 shrink-0" aria-hidden />
                  {t(`cv_${v}`)}
                </p>
              </li>
            );
          })}
          <li className="card !rounded-2xl !p-3">
            <p className="text-sm font-medium">{t("door_width")}</p>
            <p className="flex items-center gap-1 font-semibold">
              <DoorOpen className="size-4 shrink-0" aria-hidden />
              {place.doorWidthCm ? `${place.doorWidthCm} cm` : t("cv_unknown")}
            </p>
          </li>
        </ul>
      </section>

      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,9.5rem),1fr))] gap-2">
        <Btn
          aria-pressed={fav}
          onClick={() => ui.announce(t(toggleFavorite(place.id) ? "fav_added" : "fav_removed"))}
        >
          <Heart className={fav ? "fill-current" : ""} aria-hidden />
          {t(fav ? "fav_remove" : "fav_add")}
        </Btn>
        <Link to="/report" search={{ place: place.id }} className="btn btn-secondary">
          <TriangleAlert aria-hidden />
          {t("report_obstacle")}
        </Link>
        <Btn onClick={() => ui.qr(place.id)}>
          <QrCode aria-hidden />
          {t("qr_btn")}
        </Btn>
        <a
          className="btn btn-secondary"
          href={`https://www.google.com/maps/dir/?api=1&destination=${place.lat},${place.lng}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Navigation aria-hidden />
          {t("itinerary")}
          <ExternalLink aria-hidden />
          <span className="sr-only">{t("external")}</span>
        </a>
      </div>

      {alerts.length > 0 && (
        <section aria-labelledby="alerts-h" className="space-y-2">
          <h3 id="alerts-h" className="h3">
            {t("alerts_h")}
          </h3>
          {alerts.map((r) => (
            <Banner key={r.id} tone="alert" icon={<TriangleAlert />}>
              <p className="font-semibold">
                {t(`ob_${r.type}`)} · {t(r.status === "pending" ? "alert_pending" : "alert_confirmed")}
              </p>
              <p>{r.description}</p>
            </Banner>
          ))}
        </section>
      )}

      <section aria-labelledby="rev-h" className="space-y-3">
        <h3 id="rev-h" className="h3">
          {t("reviews_h")}
        </h3>
        {reviews.length === 0 && <p className="text-ink-2">{t("no_reviews")}</p>}
        <ul className="space-y-2">
          {reviews.map((r) => (
            <li key={r.id} className="card !rounded-2xl !p-3">
              <Stars value={r.stars} />
              {r.text && <p>{r.text}</p>}
              <p className="text-sm text-ink-2">{r.createdAt}</p>
            </li>
          ))}
        </ul>
        <form onSubmit={submit} className="card space-y-3" noValidate>
          <RadioCards
            legend={t("review_stars")}
            compact
            value={stars}
            onChange={setStars}
            error={error ? t("err_stars") : null}
            options={[1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n), icon: <Star aria-hidden /> }))}
          />
          <Field label={t("review_text")}>
            {(f) => <textarea {...f} rows={2} className="field" value={text} onChange={(e) => setText(e.target.value)} />}
          </Field>
          <Btn type="submit" variant="primary" className="w-full">
            {t("review_send")}
          </Btn>
        </form>
      </section>
    </div>
  );
}
