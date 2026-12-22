import { Link, type LinkProps } from "@tanstack/react-router";
import {
  Accessibility,
  BellRing,
  BookOpen,
  Building2,
  CalendarCheck,
  ChartColumn,
  CircleHelp,
  Flag,
  Heart,
  Info,
  ListChecks,
  Lock,
  RotateCcw,
  Sparkles,
  User,
  type LucideIcon,
} from "lucide-react";
import { useState } from "react";

import { useA11y } from "@/lib/rifq/a11y";
import { LANGS, useT, type Key } from "@/lib/rifq/i18n";
import { resetAll, setDb, useDb } from "@/lib/rifq/store";

import { ConfirmDialog, Modal, Segmented } from "./ui";
import { useUi } from "./ui-context";

type To = NonNullable<LinkProps["to"]>;
const LINKS: { to: To; icon: LucideIcon; label: Key }[][] = [
  [
    { to: "/", icon: User, label: "dr_account" },
    { to: "/profile", icon: User, label: "dr_profile" },
    { to: "/favorites", icon: Heart, label: "nav_fav" },
    { to: "/my-reports", icon: Flag, label: "dr_reports" },
    { to: "/bookings", icon: CalendarCheck, label: "dr_bookings" },
  ],
  [
    { to: "/accessibility", icon: Accessibility, label: "a11y_title" },
    { to: "/moderation", icon: ListChecks, label: "dr_moderation" },
    { to: "/pro", icon: Building2, label: "dr_pro" },
    { to: "/dashboard", icon: ChartColumn, label: "dr_kpi" },
    { to: "/privacy", icon: Lock, label: "dr_privacy" },
    { to: "/assistant", icon: Sparkles, label: "assistant" },
  ],
];
const LINKS_END: { to: To; icon: LucideIcon; label: Key }[] = [
  { to: "/help", icon: CircleHelp, label: "dr_help" },
  { to: "/about", icon: Info, label: "dr_about" },
];

/** End-edge drawer in the iOS inset-grouped style. */
export function Drawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useT();
  const ui = useUi();
  const a = useA11y();
  const lang = useDb("settings").lang;
  const [confirm, setConfirm] = useState(false);

  const row = (l: { to: To; icon: LucideIcon; label: Key }) => (
    <Link key={l.to} to={l.to} className="row-link" onClick={onClose}>
      <l.icon aria-hidden />
      <span className="min-w-0 flex-1">{t(l.label)}</span>
    </Link>
  );

  return (
    <Modal open={open} onClose={onClose} title={t("menu")} side="end">
      <div className="space-y-4 pb-4">
        <div className="card flex items-center gap-3">
          <span className="grid size-12 shrink-0 place-items-center rounded-full bg-surface-2">
            <User className="size-6" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="font-semibold">{t("guest")}</p>
            <span className="pill">{t("free_access")}</span>
          </div>
        </div>
        <div className="card space-y-3">
          <Segmented
            label={t("theme")}
            value={a.theme}
            onChange={(theme) => setDb("settings", (s) => ({ ...s, theme }))}
            options={[
              { value: "light" as const, label: t("theme_light") },
              { value: "dark" as const, label: t("theme_dark") },
            ]}
          />
          <Segmented
            label={t("language")}
            value={lang}
            onChange={(v) => setDb("settings", (s) => ({ ...s, lang: v }))}
            options={LANGS.map((l) => ({ value: l.id, label: l.label }))}
          />
        </div>
        {LINKS.map((group, i) => (
          <nav key={i} aria-label={`${t("menu")} ${i + 1}`} className="card group !p-0">
            {group.map(row)}
          </nav>
        ))}
        <div className="card group !p-0">
          <button
            type="button"
            className="row-link"
            onClick={() => {
              onClose();
              ui.notify();
            }}
          >
            <BellRing aria-hidden />
            <span className="min-w-0 flex-1">{t("dr_notif")}</span>
          </button>
          <button
            type="button"
            className="row-link"
            onClick={() => {
              onClose();
              ui.openOnboarding();
            }}
          >
            <BookOpen aria-hidden />
            <span className="min-w-0 flex-1">{t("dr_onboarding")}</span>
          </button>
          {LINKS_END.map(row)}
          <button type="button" className="row-link text-error" onClick={() => setConfirm(true)}>
            <RotateCcw aria-hidden />
            <span className="min-w-0 flex-1">{t("reset_demo")}</span>
          </button>
        </div>
      </div>
      <ConfirmDialog
        open={confirm}
        title={t("reset_demo")}
        message={t("reset_confirm")}
        confirmLabel={t("confirm")}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          resetAll(true);
          setConfirm(false);
          onClose();
          ui.announce(t("reset_done"));
          ui.openOnboarding();
        }}
      />
    </Modal>
  );
}
