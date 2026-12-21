import { createFileRoute } from "@tanstack/react-router";
import { Copy, ExternalLink, MessageCircle, RotateCcw } from "lucide-react";
import { useState } from "react";

import { Btn, ConfirmDialog, Page } from "@/components/rifq/ui";
import { useUi } from "@/components/rifq/ui-context";
import { useT } from "@/lib/rifq/i18n";
import { seo } from "@/lib/rifq/seo";
import { resetAll } from "@/lib/rifq/store";

export const Route = createFileRoute("/help")({
  head: () => seo("Aide, FAQ & WhatsApp — RIFQ", "Questions fréquentes sur RIFQ, contact WhatsApp Business de démonstration et réinitialisation de la démo."),
  component: HelpPage,
});

const WHATSAPP = "+212 600 000 000";

function HelpPage() {
  const { t } = useT();
  const ui = useUi();
  const [confirm, setConfirm] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(WHATSAPP);
      ui.announce(t("wa_copied"));
    } catch {
      ui.announce(WHATSAPP);
    }
  };

  return (
    <Page title={t("dr_help")}>
      <section aria-labelledby="faq-h" className="space-y-2">
        <h2 id="faq-h" className="h2">
          FAQ
        </h2>
        {([1, 2, 3, 4] as const).map((n) => (
          <details key={n} className="card !py-1">
            <summary className="flex min-h-12 cursor-pointer items-center font-semibold">{t(`faq${n}_q`)}</summary>
            <p className="pb-3 text-ink-2">{t(`faq${n}_a`)}</p>
          </details>
        ))}
      </section>

      <section aria-labelledby="wa-h" className="card space-y-3">
        <h2 id="wa-h" className="h2 flex items-center gap-2">
          <MessageCircle className="size-6 shrink-0" aria-hidden />
          WhatsApp Business
        </h2>
        <p>{t("wa_p")}</p>
        <p className="font-display text-xl font-semibold" dir="ltr">
          {WHATSAPP}
        </p>
        <div className="flex flex-wrap gap-2">
          <Btn variant="primary" className="flex-1" onClick={() => void copy()}>
            <Copy aria-hidden />
            {t("wa_copy")}
          </Btn>
          <a className="btn btn-secondary flex-1" href="https://wa.me/212600000000" target="_blank" rel="noopener noreferrer">
            WhatsApp
            <ExternalLink aria-hidden />
            <span className="sr-only">{t("external")}</span>
          </a>
        </div>
        <p className="text-sm text-ink-2">{t("wa_warn")}</p>
      </section>

      <Btn variant="danger" className="w-full" onClick={() => setConfirm(true)}>
        <RotateCcw aria-hidden />
        {t("reset_demo")}
      </Btn>
      <ConfirmDialog
        open={confirm}
        title={t("reset_demo")}
        message={t("reset_confirm")}
        confirmLabel={t("confirm")}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          resetAll(true);
          setConfirm(false);
          ui.announce(t("reset_done"));
          ui.openOnboarding();
        }}
      />
    </Page>
  );
}
