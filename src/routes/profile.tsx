import { Link, createFileRoute } from "@tanstack/react-router";
import { Accessibility, CalendarCheck, Flag, Lock, User } from "lucide-react";
import { useState, type FormEvent } from "react";

import { MobilityPicker } from "@/components/rifq/Consent";
import { Btn, Field, Page } from "@/components/rifq/ui";
import { useUi } from "@/components/rifq/ui-context";
import { cloudCopy } from "@/lib/rifq/cloud-copy";
import { useT } from "@/lib/rifq/i18n";
import { seo } from "@/lib/rifq/seo";
import { signInWithPassword, signOut, signUpWithPassword, useCloudSync } from "@/lib/rifq/store";

export const Route = createFileRoute("/profile")({
  head: () => seo("Mon profil & mobilité — RIFQ", "Choisissez votre profil de mobilité pour filtrer les lieux adaptés à vos besoins."),
  component: ProfilePage,
});

function ProfilePage() {
  const { t, lang } = useT();
  const ui = useUi();
  const cloud = useCloudSync();
  const copy = cloudCopy(lang);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const accountAction = async (action: "sign-in" | "sign-up") => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      if (action === "sign-in") await signInWithPassword(email.trim(), password);
      else if (!(await signUpWithPassword(email.trim(), password))) setNotice(copy.confirmEmail);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : copy.syncFailed);
    } finally {
      setBusy(false);
    }
  };

  const logout = async () => {
    setBusy(true);
    setError("");
    try {
      await signOut();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : copy.syncFailed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page title={t("dr_profile")}>
      <div className="card flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-surface-2">
          <User className="size-6" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="font-semibold">{cloud.email ?? t("guest")}</p>
          <span className="pill">{t("free_access")}</span>
        </div>
      </div>
      <section className="card space-y-3" aria-labelledby="cloud-account-title">
        <div>
          <h2 id="cloud-account-title" className="h3">{copy.account}</h2>
          <p className="text-sm text-ink-2">{copy.accountIntro}</p>
        </div>
        {!cloud.configured ? (
          <p role="status" className="text-sm text-ink-2">{cloud.error ?? copy.localOnly}</p>
        ) : cloud.email ? (
          <>
            <p className="font-medium">{cloud.email}</p>
            <p role="status" className="text-sm text-ink-2">
              {cloud.status === "syncing" ? copy.syncStarting : cloud.status === "synced" ? copy.syncReady : cloud.error ?? copy.syncFailed}
            </p>
            {cloud.role === "admin" && <span className="pill">RIFQ admin</span>}
            <Btn className="w-full" disabled={busy} onClick={() => void logout()}>
              {copy.signOut}
            </Btn>
          </>
        ) : (
          <form
            className="space-y-3"
            onSubmit={(event: FormEvent) => {
              event.preventDefault();
              void accountAction("sign-in");
            }}
          >
            <Field label={copy.email}>
              {(field) => (
                <input
                  {...field}
                  type="email"
                  autoComplete="email"
                  required
                  className="field"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                />
              )}
            </Field>
            <Field label={copy.password}>
              {(field) => (
                <input
                  {...field}
                  type="password"
                  autoComplete="current-password"
                  minLength={8}
                  required
                  className="field"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              )}
            </Field>
            {error && (
              <p role="alert" className="error-text">
                {error}
              </p>
            )}
            {notice && (
              <p role="status" className="text-sm text-ink-2">
                {notice}
              </p>
            )}
            <p role="status" className="text-sm text-ink-2">
              {cloud.status === "syncing"
                ? copy.syncStarting
                : cloud.status === "error"
                  ? `${copy.syncFailed}: ${cloud.error}`
                  : copy.needSignIn}
            </p>
            <div className="flex flex-wrap gap-2">
              <Btn type="submit" variant="primary" className="flex-1" disabled={busy}>
                {copy.signIn}
              </Btn>
              <Btn
                type="button"
                className="flex-1"
                disabled={busy}
                onClick={(event) => {
                  if (event.currentTarget.form?.reportValidity()) void accountAction("sign-up");
                }}
              >
                {copy.signUp}
              </Btn>
            </div>
          </form>
        )}
        {error && cloud.email && <p role="alert" className="error-text">{error}</p>}
      </section>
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
