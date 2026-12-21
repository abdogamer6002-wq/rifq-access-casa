import { Accessibility, BadgeCheck } from "lucide-react";
import { useEffect, useState } from "react";

import { useT } from "@/lib/rifq/i18n";
import { getDb, setDb } from "@/lib/rifq/store";
import type { Consent } from "@/lib/rifq/types";

import { A11ySettings } from "./A11ySettings";
import { ConsentToggles, MobilityPicker } from "./Consent";
import { RifqLogo } from "./RifqLogo";
import { Banner, Btn, Modal } from "./ui";

/** Skippable 3-step onboarding: welcome + accessibility, mobility profile, consent. */
export function Onboarding({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useT();
  const [step, setStep] = useState(1);
  const [a11y, setA11y] = useState(false);
  const [consent, setConsent] = useState<Consent>({ geo: false, stats: false, notif: false });

  useEffect(() => {
    if (open) {
      setStep(1);
      setConsent(getDb().consent);
    }
  }, [open]);

  const finish = (c?: Consent) => {
    if (c) setDb("consent", c);
    setDb("onboarded", true);
    onClose();
  };

  return (
    <Modal open={open} onClose={() => finish()} title={t("step_of", { n: step })} side="full">
      <div className="mx-auto flex max-w-md flex-col gap-4 pb-6">
        {step === 1 && (
          <>
            <div className="py-6">
              <RifqLogo />
            </div>
            <Btn variant="secondary" className="w-full !min-h-14 text-lg" onClick={() => setA11y(true)}>
              <Accessibility aria-hidden />
              {t("a11y_title")}
            </Btn>
            <Btn variant="primary" className="w-full" onClick={() => setStep(2)}>
              {t("ob_start")}
            </Btn>
            <Btn variant="ghost" className="w-full" onClick={() => finish()}>
              {t("ob_skip")}
            </Btn>
          </>
        )}
        {step === 2 && (
          <>
            <p className="text-ink-2">{t("ob2_hint")}</p>
            <MobilityPicker />
            <div className="flex flex-wrap gap-2">
              <Btn className="flex-1" onClick={() => setStep(1)}>
                {t("back")}
              </Btn>
              <Btn variant="primary" className="flex-1" onClick={() => setStep(3)}>
                {t("next")}
              </Btn>
            </div>
            <Btn variant="ghost" className="w-full" onClick={() => finish()}>
              {t("ob_skip")}
            </Btn>
          </>
        )}
        {step === 3 && (
          <>
            <h3 className="h3">{t("ob3_title")}</h3>
            <p className="text-ink-2">{t("ob3_hint")}</p>
            <ConsentToggles value={consent} onChange={setConsent} />
            <Banner tone="ok" icon={<BadgeCheck />}>
              {t("pledge")}
            </Banner>
            <Btn variant="primary" className="w-full" onClick={() => finish(consent)}>
              {t("ob_accept")}
            </Btn>
            <Btn className="w-full" onClick={() => finish({ geo: false, stats: false, notif: false })}>
              {t("ob_refuse")}
            </Btn>
            <Btn variant="ghost" className="w-full" onClick={() => setStep(2)}>
              {t("back")}
            </Btn>
          </>
        )}
      </div>
      <Modal open={a11y} onClose={() => setA11y(false)} title={t("a11y_title")}>
        <A11ySettings />
      </Modal>
    </Modal>
  );
}
