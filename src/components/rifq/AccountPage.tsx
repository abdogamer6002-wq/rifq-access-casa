import { Download, FileUp, Save, UserRound } from "lucide-react";
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from "react";

import { CloudAccountPanel } from "./CloudAccountPanel";
import { ConsentToggles } from "./Consent";
import { Banner, Btn, ConfirmDialog, Field, Page } from "./ui";
import { useT } from "@/lib/rifq/i18n";
import { defaults, getDb, replaceDb, setDb, uid, useDb } from "@/lib/rifq/store";
import type { DB, Lang, LocalAccount, Mobility } from "@/lib/rifq/types";

const LANGUAGES: { id: Lang; label: string }[] = [
  { id: "fr", label: "Français" },
  { id: "ar", label: "العربية" },
  { id: "ary", label: "الدارجة" },
  { id: "en", label: "English" },
  { id: "es", label: "Español" },
  { id: "zgh", label: "ⵜⴰⵎⴰⵣⵉⵖⵜ" },
];
const MOBILITY: { id: Mobility; label: string }[] = [
  { id: "wheelchair", label: "Fauteuil roulant" },
  { id: "walking", label: "Difficultés de marche" },
  { id: "stroller", label: "Poussette" },
  { id: "other", label: "Autre besoin" },
];
const AVATAR_COLORS = ["#23395B", "#426A8C", "#C7A76C", "#6B7280"];
const DATA_ARRAYS = [
  "places",
  "reports",
  "favorites",
  "reviews",
  "bookings",
  "surveys",
  "posts",
  "supportTickets",
  "messages",
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function readBackup(value: unknown): DB | null {
  if (!isRecord(value) || value["format"] !== "rifq-account-backup" || value["version"] !== 1)
    return null;
  const data = value["data"];
  if (!isRecord(data) || !isRecord(data["settings"]) || !isRecord(data["consent"])) return null;
  const base = defaults();
  const settings = data["settings"];
  const consent = data["consent"];
  if (!LANGUAGES.some((language) => language.id === settings["lang"])) return null;
  if (
    typeof settings["textScale"] !== "number" ||
    ![100, 115, 130, 150, 200].includes(settings["textScale"])
  )
    return null;
  if (!DATA_ARRAYS.every((key) => Array.isArray(data[key]))) return null;
  if (
    !Array.isArray(data["localAccounts"]) ||
    !data["localAccounts"].every(
      (account) =>
        isRecord(account) &&
        typeof account["id"] === "string" &&
        typeof account["fullName"] === "string",
    )
  )
    return null;
  if (!Array.isArray(data["favorites"]) || !data["favorites"].every((id) => typeof id === "string"))
    return null;
  if (!["geo", "stats", "notif"].every((key) => typeof consent[key] === "boolean")) return null;
  return {
    ...base,
    ...data,
    settings: { ...base.settings, ...settings },
    consent: { ...base.consent, ...consent },
  } as DB;
}

const EMPTY: Omit<LocalAccount, "id" | "updatedAt"> = {
  fullName: "",
  email: "",
  phone: "",
  neighborhood: "",
  mobility: null,
  language: "fr",
  avatarColor: AVATAR_COLORS[0]!,
};

export function AccountPage() {
  const { t } = useT();
  const accounts = useDb("localAccounts");
  const activeId = useDb("activeLocalAccountId");
  const consent = useDb("consent");
  const [selectedId, setSelectedId] = useState(activeId ?? "");
  const [draft, setDraft] = useState(EMPTY);
  const [notice, setNotice] = useState("");
  const [formError, setFormError] = useState("");
  const [backupError, setBackupError] = useState("");
  const [pendingBackup, setPendingBackup] = useState<DB | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const account = accounts.find((item) => item.id === selectedId);
    setDraft(
      account
        ? {
            fullName: account.fullName,
            email: account.email,
            phone: account.phone,
            neighborhood: account.neighborhood,
            mobility: account.mobility,
            language: account.language,
            avatarColor: account.avatarColor,
          }
        : EMPTY,
    );
  }, [accounts, selectedId]);

  const save = (event: FormEvent) => {
    event.preventDefault();
    if (draft.fullName.trim().length < 2) {
      setFormError(t("account_name_invalid"));
      return;
    }
    if (draft.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email)) {
      setFormError(t("account_email_invalid"));
      return;
    }
    const id = selectedId || uid();
    const account: LocalAccount = {
      ...draft,
      id,
      fullName: draft.fullName.trim(),
      updatedAt: new Date().toISOString(),
    };
    const savedAccount = setDb("localAccounts", (list) => [
      account,
      ...list.filter((item) => item.id !== id),
    ]);
    const savedActiveId = setDb("activeLocalAccountId", id);
    const savedProfile = setDb("profile", draft.mobility);
    const savedSettings = setDb("settings", (settings) => ({ ...settings, lang: draft.language }));
    setSelectedId(id);
    setFormError("");
    setNotice(
      t(
        savedAccount && savedActiveId && savedProfile && savedSettings
          ? "account_saved"
          : "account_storage_failed",
      ),
    );
  };

  const switchTo = (id: string) => {
    const account = accounts.find((item) => item.id === id);
    if (!account) return;
    setSelectedId(id);
    const savedId = setDb("activeLocalAccountId", id);
    const savedProfile = setDb("profile", account.mobility);
    const savedSettings = setDb("settings", (settings) => ({
      ...settings,
      lang: account.language,
    }));
    setNotice(
      t(savedId && savedProfile && savedSettings ? "account_switched" : "account_storage_failed"),
    );
  };

  const downloadBackup = () => {
    const backup = {
      format: "rifq-account-backup",
      version: 1,
      exportedAt: new Date().toISOString(),
      data: getDb(),
    };
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = "rifq-account-backup.json";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice(t("account_backup_done"));
  };

  const readFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    setBackupError("");
    setNotice("");
    if (!file) return;
    if (file.size > 5_000_000) {
      setBackupError(t("account_backup_invalid"));
      return;
    }
    try {
      const backup = readBackup(JSON.parse(await file.text()) as unknown);
      if (!backup) {
        setBackupError(t("account_backup_invalid"));
        return;
      }
      setPendingBackup(backup);
    } catch {
      setBackupError(t("account_backup_invalid"));
    }
  };

  const removeAccount = () => {
    const next = accounts.filter((account) => account.id !== activeId);
    const savedAccounts = setDb("localAccounts", next);
    const savedId = setDb("activeLocalAccountId", next[0]?.id ?? null);
    const savedProfile = setDb("profile", next[0]?.mobility ?? null);
    setSelectedId(next[0]?.id ?? "");
    setDeleteOpen(false);
    setNotice(
      t(savedAccounts && savedId && savedProfile ? "account_deleted" : "account_storage_failed"),
    );
  };

  return (
    <Page title={t("account_title")} intro={t("account_intro")}>
      <section className="card space-y-3">
        <h2 className="h2 flex items-center gap-2">
          <UserRound aria-hidden />
          {t("account_local_title")}
        </h2>
        <p className="text-sm text-ink-2">{t("account_local_hint")}</p>
        {accounts.length > 0 && (
          <Field label={t("account_switch")}>
            {(field) => (
              <select
                {...field}
                className="field"
                value={selectedId}
                onChange={(event) => switchTo(event.target.value)}
              >
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.fullName}
                  </option>
                ))}
              </select>
            )}
          </Field>
        )}
        <form className="space-y-3" onSubmit={save} noValidate>
          <Field label={t("account_name")}>
            {(field) => (
              <input
                {...field}
                required
                minLength={2}
                maxLength={100}
                className="field"
                value={draft.fullName}
                onChange={(event) => setDraft({ ...draft, fullName: event.target.value })}
              />
            )}
          </Field>
          <Field label={t("account_email")}>
            {(field) => (
              <input
                {...field}
                type="email"
                autoComplete="email"
                className="field"
                value={draft.email}
                onChange={(event) => setDraft({ ...draft, email: event.target.value })}
              />
            )}
          </Field>
          <Field label={t("account_phone")}>
            {(field) => (
              <input
                {...field}
                type="tel"
                autoComplete="tel"
                className="field"
                value={draft.phone}
                onChange={(event) => setDraft({ ...draft, phone: event.target.value })}
              />
            )}
          </Field>
          <Field label={t("account_neighborhood")}>
            {(field) => (
              <input
                {...field}
                maxLength={100}
                className="field"
                value={draft.neighborhood}
                onChange={(event) => setDraft({ ...draft, neighborhood: event.target.value })}
              />
            )}
          </Field>
          <Field label={t("ob2_title")}>
            {(field) => (
              <select
                {...field}
                className="field"
                value={draft.mobility ?? ""}
                onChange={(event) =>
                  setDraft({ ...draft, mobility: (event.target.value || null) as Mobility | null })
                }
              >
                <option value="">{t("account_optional")}</option>
                {MOBILITY.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label={t("language")}>
            {(field) => (
              <select
                {...field}
                className="field"
                value={draft.language}
                onChange={(event) => setDraft({ ...draft, language: event.target.value as Lang })}
              >
                {LANGUAGES.map((language) => (
                  <option key={language.id} value={language.id}>
                    {language.label}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <Field label={t("account_avatar")}>
            {(field) => (
              <select
                {...field}
                className="field"
                value={draft.avatarColor}
                onChange={(event) => setDraft({ ...draft, avatarColor: event.target.value })}
              >
                {AVATAR_COLORS.map((color) => (
                  <option key={color} value={color}>
                    {color}
                  </option>
                ))}
              </select>
            )}
          </Field>
          <div className="flex flex-wrap gap-2">
            <Btn type="submit" variant="primary" className="flex-1">
              <Save aria-hidden />
              {t("account_save")}
            </Btn>
            <Btn
              type="button"
              className="flex-1"
              onClick={() => {
                setSelectedId("");
                setDraft(EMPTY);
                setFormError("");
              }}
            >
              {t("account_new")}
            </Btn>
          </div>
        </form>
        {formError && (
          <p role="alert" className="error-text">
            {formError}
          </p>
        )}
        {notice && (
          <Banner tone="ok" icon={<Save aria-hidden />}>
            {notice}
          </Banner>
        )}
        {activeId && (
          <Btn variant="danger" className="w-full" onClick={() => setDeleteOpen(true)}>
            {t("account_delete")}
          </Btn>
        )}
      </section>

      <section className="card space-y-3">
        <h2 className="h2">{t("account_backup_title")}</h2>
        <p className="text-sm text-ink-2">{t("account_backup_hint")}</p>
        <Btn variant="primary" className="w-full" onClick={downloadBackup}>
          <Download aria-hidden />
          {t("account_backup")}
        </Btn>
        <input
          ref={fileInput}
          className="sr-only"
          type="file"
          accept=".json,application/json"
          onChange={(event) => void readFile(event)}
        />
        <Btn className="w-full" onClick={() => fileInput.current?.click()}>
          <FileUp aria-hidden />
          {t("account_restore")}
        </Btn>
        {backupError && (
          <p role="alert" className="error-text">
            {backupError}
          </p>
        )}
      </section>

      <section className="card space-y-3">
        <h2 className="h2">{t("dr_privacy")}</h2>
        <p className="text-sm text-ink-2">{t("account_privacy_hint")}</p>
        <ConsentToggles value={consent} onChange={(value) => setDb("consent", value)} />
      </section>

      <CloudAccountPanel />

      <ConfirmDialog
        open={Boolean(pendingBackup)}
        title={t("account_restore")}
        message={t("account_restore_confirm")}
        confirmLabel={t("confirm")}
        onClose={() => setPendingBackup(null)}
        onConfirm={() => {
          const restored = pendingBackup ? replaceDb(pendingBackup) : false;
          setPendingBackup(null);
          setSelectedId(pendingBackup?.activeLocalAccountId ?? "");
          setNotice(t(restored ? "account_restored" : "account_storage_failed"));
        }}
      />
      <ConfirmDialog
        open={deleteOpen}
        title={t("account_delete")}
        message={t("account_delete_confirm")}
        confirmLabel={t("confirm")}
        onClose={() => setDeleteOpen(false)}
        onConfirm={removeAccount}
      />
    </Page>
  );
}
