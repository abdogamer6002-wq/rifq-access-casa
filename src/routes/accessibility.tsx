import { createFileRoute } from "@tanstack/react-router";

import { A11ySettings } from "@/components/rifq/A11ySettings";
import { Page } from "@/components/rifq/ui";
import { useT } from "@/lib/rifq/i18n";
import { seo } from "@/lib/rifq/seo";

export const Route = createFileRoute("/accessibility")({
  head: () =>
    seo("Paramètres d'accessibilité — RIFQ", "Taille du texte, thèmes, contraste élevé, transparence et animations réduites, en cinq langues."),
  component: AccessibilityPage,
});

function AccessibilityPage() {
  const { t } = useT();
  return (
    <Page title={t("a11y_title")} intro={t("a11y_intro")}>
      <A11ySettings />
    </Page>
  );
}
