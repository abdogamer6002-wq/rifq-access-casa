import { Link, createFileRoute } from "@tanstack/react-router";
import { CircleCheck, Send } from "lucide-react";
import { useRef, useState, type ChangeEvent, type FormEvent } from "react";

import { PlaceSelect } from "@/components/rifq/PlaceSelect";
import { Banner, Btn, Field, Page, RadioCards } from "@/components/rifq/ui";
import { useUi } from "@/components/rifq/ui-context";
import { OBSTACLES } from "@/lib/rifq/data";
import { useT } from "@/lib/rifq/i18n";
import { validateReport, type ReportField } from "@/lib/rifq/logic";
import { seo } from "@/lib/rifq/seo";
import { addReport, getDb, today, uid } from "@/lib/rifq/store";
import type { Obstacle } from "@/lib/rifq/types";

const MAX_PHOTO_BYTES = 400_000; // larger photos keep only their name + description

export const Route = createFileRoute("/report")({
  validateSearch: (s: Record<string, unknown>): { place?: string } => {
    const v = s["place"];
    return typeof v === "string" && v ? { place: v } : {};
  },
  head: () =>
    seo("Signaler un obstacle — RIFQ", "Signalez une rampe endommagée, un ascenseur en panne ou un trottoir obstrué à Casablanca."),
  component: ReportPage,
});

function ReportPage() {
  const { t } = useT();
  const ui = useUi();
  const search = Route.useSearch();
  const known = getDb().places.some((p) => p.id === search.place);
  const [where, setWhere] = useState(known && search.place ? search.place : "street");
  const [type, setType] = useState<Obstacle | null>(null);
  const [description, setDescription] = useState("");
  const [photo, setPhoto] = useState<{ name: string; data?: string } | null>(null);
  const [photoAlt, setPhotoAlt] = useState("");
  const [errors, setErrors] = useState<ReportField[]>([]);
  const [done, setDone] = useState(false);
  const summary = useRef<HTMLDivElement>(null);

  const onFile = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setPhoto(null);
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhoto({ name: file.name });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setPhoto(typeof reader.result === "string" ? { name: file.name, data: reader.result } : { name: file.name });
    reader.onerror = () => setPhoto({ name: file.name });
    reader.readAsDataURL(file);
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found = validateReport({ type, description, hasPhoto: photo !== null, photoAlt });
    setErrors(found);
    if (found.length > 0 || !type) {
      ui.announce(t("err_fix"));
      summary.current?.focus();
      return;
    }
    addReport({
      id: uid(),
      placeId: where === "street" ? null : where,
      type,
      description: description.trim(),
      createdAt: today(),
      mine: true,
      ...(photo ? { photoName: photo.name, photoAlt: photoAlt.trim() } : {}),
      ...(photo?.data ? { photoData: photo.data } : {}),
    });
    setDone(true);
    ui.announce(t("rp_done_t"));
  };

  if (done) {
    return (
      <Page title={t("report_title")}>
        <Banner tone="ok" icon={<CircleCheck />}>
          <p className="font-semibold">{t("rp_done_t")}</p>
          <p>{t("rp_done_p")}</p>
        </Banner>
        <Btn variant="primary" className="w-full" onClick={ui.survey}>
          {t("give_feedback")}
        </Btn>
        <Link to="/my-reports" className="btn btn-secondary w-full">
          {t("dr_reports")}
        </Link>
        <Btn
          variant="ghost"
          className="w-full"
          onClick={() => {
            setType(null);
            setDescription("");
            setPhoto(null);
            setPhotoAlt("");
            setDone(false);
          }}
        >
          {t("rp_new")}
        </Btn>
      </Page>
    );
  }

  const has = (f: ReportField) => errors.includes(f);
  return (
    <Page title={t("report_title")} intro={t("rp_intro")}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div ref={summary} tabIndex={-1}>
          {errors.length > 0 && (
            <p className="error-text" role="alert">
              {t("err_fix")}
            </p>
          )}
        </div>
        <Field label={t("rp_where")}>
          {(f) => <PlaceSelect id={f.id} value={where} onChange={setWhere} street describedBy={f["aria-describedby"]} />}
        </Field>
        <RadioCards<Obstacle>
          legend={t("rp_type")}
          value={type}
          onChange={setType}
          error={has("type") ? t("err_type") : null}
          options={OBSTACLES.map((o) => ({ value: o, label: t(`ob_${o}`) }))}
        />
        <Field label={t("rp_desc")} hint={t("rp_desc_h")} error={has("description") ? t("err_desc") : null}>
          {(f) => <textarea {...f} rows={4} className="field" value={description} onChange={(e) => setDescription(e.target.value)} />}
        </Field>
        <Field label={t("rp_photo")} hint={t("rp_photo_h")}>
          {(f) => <input {...f} type="file" accept="image/*" className="field" onChange={onFile} />}
        </Field>
        {photo && !photo.data && <p className="text-sm text-ink-2">{t("rp_big")}</p>}
        {photo && (
          <Field label={t("rp_alt")} hint={t("rp_alt_h")} error={has("photoAlt") ? t("err_alt") : null}>
            {(f) => <input {...f} type="text" className="field" value={photoAlt} onChange={(e) => setPhotoAlt(e.target.value)} />}
          </Field>
        )}
        <Btn type="submit" variant="primary" className="w-full">
          <Send aria-hidden />
          {t("rp_submit")}
        </Btn>
      </form>
    </Page>
  );
}
