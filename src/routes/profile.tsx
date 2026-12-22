import { Link, createFileRoute } from "@tanstack/react-router";
import { Accessibility, CalendarCheck, Flag, Lock, User } from "lucide-react";

import { CloudAccountPanel } from "@/components/rifq/CloudAccountPanel";
import { MobilityPicker } from "@/components/rifq/Consent";
import { Btn, Field, Page } from "@/components/rifq/ui";
import { useUi } from "@/components/rifq/ui-context";
import { useT } from "@/lib/rifq/i18n";
import { seo } from "@/lib/rifq/seo";

export const Route = createFileRoute("/profile")({
  head: () =>
    seo(
      "Mon profil & mobilité — RIFQ",
      "Choisissez votre profil de mobilité pour filtrer les lieux adaptés à vos besoins.",
    ),
  component: ProfilePage,
});

function ProfilePage() {
  const { t } = useT();
  const ui = useUi();

  return (
    <Page title={t("dr_profile")}>
      <div className="card flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-surface-2">
          <User className="size-6" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="font-semibold">{t("guest")}</p>
          <span className="pill">{t("free_access")}</span>
        </div>
      </div>
      <CloudAccountPanel />
      <Link to="/" search={{ view: "account" }} className="btn btn-primary w-full">
        <User aria-hidden />
        {t("dr_account")}
      </Link>
      <div className="card space-y-2">
        <MobilityPicker />
        <p className="text-sm text-ink-2">{t("ob2_hint")}</p>
      </div>
      <nav aria-label={t("dr_profile")} className="card group !p-0">
        <Link to="/accessibility" className="row-link">
          <Accessibility aria-hidden />
          {t("a11y_title")}
        </Link>
        <Link to="/my-reports" className="row-link">
          <Flag aria-hidden />
          {t("dr_reports")}
        </Link>
        <Link to="/bookings" className="row-link">
          <CalendarCheck aria-hidden />
          {t("dr_bookings")}
        </Link>
        <Link to="/privacy" className="row-link">
          <Lock aria-hidden />
          {t("dr_privacy")}
        </Link>
      </nav>
      <Btn className="w-full" onClick={ui.openOnboarding}>
        {t("dr_onboarding")}
      </Btn>
    </Page>
  );
}
