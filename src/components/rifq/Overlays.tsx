import { useNavigate } from "@tanstack/react-router";
import { CircleCheck, Info, Printer, ScanLine } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState, type FormEvent } from "react";

import { useT } from "@/lib/rifq/i18n";
import { setDb, today, useDb } from "@/lib/rifq/store";

import { Banner, Btn, Modal, RadioCards } from "./ui";
import type { PayRequest } from "./ui-context";

type Method = "cmi" | "card" | "wallet";

/** Simulated mobile payment (non-medical and B2B only). No real transaction happens. */
export function PaymentSheet({ req, onClose }: { req: PayRequest | null; onClose: () => void }) {
  const { t } = useT();
  const [method, setMethod] = useState<Method>("cmi");
  const [paid, setPaid] = useState(false);
  useEffect(() => {
    if (req) setPaid(false);
  }, [req]);

  return (
    <Modal open={req !== null} onClose={onClose} title={t("pay_title")}>
      {req && !paid && (
        <div className="space-y-4">
          <Banner tone="alert" icon={<Info />}>
            {t("pay_sim")}
          </Banner>
          <dl className="card space-y-1">
            <div className="flex flex-wrap justify-between gap-2">
              <dt className="min-w-0">{req.label}</dt>
              <dd className="font-semibold">{req.amount} DH</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2">
              <dt>{t("pay_fee")}</dt>
              <dd className="font-semibold">0 DH</dd>
            </div>
            <div className="flex flex-wrap justify-between gap-2 border-t border-line pt-1 text-lg font-bold">
              <dt>{t("pay_total")}</dt>
              <dd>{req.amount} DH</dd>
            </div>
          </dl>
          <RadioCards<Method>
            legend={t("pay_method")}
            value={method}
            onChange={setMethod}
            options={[
              { value: "cmi", label: t("pay_cmi") },
              { value: "card", label: t("pay_card") },
              { value: "wallet", label: t("pay_wallet") },
            ]}
          />
          <Btn
            variant="primary"
            className="w-full"
            onClick={() => {
              req.onPaid();
              setPaid(true);
            }}
          >
            {t("pay_btn", { amount: req.amount })}
          </Btn>
        </div>
      )}
      {req && paid && (
        <div className="space-y-4">
          <Banner tone="ok" icon={<CircleCheck />}>
            {t("pay_ok")}
          </Banner>
          <Btn variant="primary" className="w-full" onClick={onClose}>
            {t("close")}
          </Btn>
        </div>
      )}
    </Modal>
  );
}

const scale = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => ({ value: from + i, label: String(from + i) }));

/** CSAT (clarity + usefulness, 1–5) and NPS (0–10) micro-survey. */
export function SurveySheet({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const { t } = useT();
  const [clarity, setClarity] = useState<number | null>(null);
  const [utility, setUtility] = useState<number | null>(null);
  const [nps, setNps] = useState<number | null>(null);
  const [error, setError] = useState(false);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (clarity === null || utility === null || nps === null) {
      setError(true);
      return;
    }
    setDb("surveys", (s) => [...s, { clarity, utility, nps, createdAt: today() }]);
    setClarity(null);
    setUtility(null);
    setNps(null);
    setError(false);
    onDone();
  };

  return (
    <Modal open={open} onClose={onClose} title={t("sv_title")}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <RadioCards legend={t("sv_clarity")} compact value={clarity} onChange={setClarity} options={scale(1, 5)} />
        <RadioCards legend={t("sv_utility")} compact value={utility} onChange={setUtility} options={scale(1, 5)} />
        <RadioCards
          legend={t("sv_nps")}
          compact
          value={nps}
          onChange={setNps}
          options={scale(0, 10)}
          error={error ? t("err_survey") : null}
        />
        <Btn type="submit" variant="primary" className="w-full">
          {t("sv_send")}
        </Btn>
      </form>
    </Modal>
  );
}

/** Printable phygital card. The QR is always pure black on white, whatever the theme. */
export function QrSheet({ placeId, onClose }: { placeId: string | null; onClose: () => void }) {
  const { t } = useT();
  const navigate = useNavigate();
  const place = useDb("places").find((p) => p.id === placeId);
  const scans = useDb("scans");

  return (
    <Modal open={placeId !== null} onClose={onClose} title={t("qr_title")}>
      {place && (
        <div className="space-y-4">
          <div className="print-card card mx-auto flex max-w-xs flex-col items-center gap-3 text-center">
            <p className="font-display text-lg font-semibold">
              {t(place.status === "verified" ? "qr_verified" : "qr_listed")}
            </p>
            <div className="rounded-2xl bg-[#FFFFFF] p-3">
              <QRCodeSVG
                value={`${window.location.origin}/map?place=${place.id}`}
                size={176}
                bgColor="#FFFFFF"
                fgColor="#000000"
                marginSize={4}
                role="img"
                aria-label={t("qr_alt", { name: place.name })}
              />
            </div>
            <p className="font-semibold">{place.name}</p>
            <p className="text-sm text-ink-2">{t("demo_data")}</p>
          </div>
          <p className="text-center text-sm text-ink-2">{t("qr_scans", { n: scans[place.id] ?? 0 })}</p>
          <div className="flex flex-wrap gap-2">
            <Btn
              variant="primary"
              className="flex-1"
              onClick={() => {
                setDb("scans", (s) => ({ ...s, [place.id]: (s[place.id] ?? 0) + 1 }));
                onClose();
                void navigate({ to: "/map", search: { place: place.id } });
              }}
            >
              <ScanLine aria-hidden />
              {t("qr_scan")}
            </Btn>
            <Btn className="flex-1" onClick={() => window.print()}>
              <Printer aria-hidden />
              {t("qr_print")}
            </Btn>
          </div>
        </div>
      )}
    </Modal>
  );
}
