import { createFileRoute } from "@tanstack/react-router";
import { Copy, ExternalLink, MessageCircle, RotateCcw } from "lucide-react";
import { useState, type FormEvent } from "react";

import { Btn, ConfirmDialog, Field, Page } from "@/components/rifq/ui";
import { useUi } from "@/components/rifq/ui-context";
import { cloudCopy } from "@/lib/rifq/cloud-copy";
import { useT } from "@/lib/rifq/i18n";
import { seo } from "@/lib/rifq/seo";
import { resetAll, setDb, uid, useCloudSync, useDb } from "@/lib/rifq/store";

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

      <SupportInbox />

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

function SupportInbox() {
  const { t, lang } = useT();
  const copy = cloudCopy(lang);
  const ui = useUi();
  const cloud = useCloudSync();
  const tickets = useDb("supportTickets");
  const messages = useDb("messages");
  const [subject, setSubject] = useState("");
  const [body, setBody] = useState("");
  const [replies, setReplies] = useState<Record<string, string>>({});
  const canSend = cloud.status === "synced";

  const createTicket = (event: FormEvent) => {
    event.preventDefault();
    if (!canSend || !subject.trim() || !body.trim()) return;
    const ticketId = uid();
    const createdAt = new Date().toISOString();
    setDb("supportTickets", (list) => [
      { id: ticketId, subject: subject.trim(), status: "open", createdAt },
      ...list,
    ]);
    setDb("messages", (list) => [
      { id: uid(), ticketId, body: body.trim(), createdAt, fromSupport: false },
      ...list,
    ]);
    setSubject("");
    setBody("");
    ui.announce(copy.ticketSent);
  };

  const sendReply = (event: FormEvent, ticketId: string) => {
    event.preventDefault();
    const message = replies[ticketId]?.trim();
    if (!canSend || !message) return;
    setDb("messages", (list) => [
      {
        id: uid(),
        ticketId,
        body: message,
        createdAt: new Date().toISOString(),
        fromSupport: false,
      },
      ...list,
    ]);
    setReplies((current) => ({ ...current, [ticketId]: "" }));
    ui.announce(copy.ticketSent);
  };

  return (
    <section className="card space-y-3" aria-labelledby="support-title">
      <div>
        <h2 id="support-title" className="h2">
          {copy.support}
        </h2>
        <p className="text-sm text-ink-2">{copy.supportIntro}</p>
      </div>
      {!cloud.configured || !cloud.email ? (
        <p role="status" className="text-sm text-ink-2">
          {!cloud.configured ? (
            copy.localOnly
          ) : (
            <a className="text-primary underline" href="/profile">
              {copy.accountIntro}
            </a>
          )}
        </p>
      ) : cloud.status === "syncing" ? (
        <p role="status" className="text-sm text-ink-2">
          {copy.syncStarting}
        </p>
      ) : cloud.status === "synced" ? (
        <>
          <form className="space-y-3" onSubmit={createTicket}>
            <Field label={copy.ticketSubject}>
              {(field) => (
                <input
                  {...field}
                  required
                  maxLength={160}
                  className="field"
                  value={subject}
                  onChange={(event) => setSubject(event.target.value)}
                />
              )}
            </Field>
            <Field label={copy.message}>
              {(field) => (
                <textarea
                  {...field}
                  required
                  maxLength={4000}
                  rows={3}
                  className="field"
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                />
              )}
            </Field>
            <Btn type="submit" variant="primary" className="w-full">
              {copy.createTicket}
            </Btn>
          </form>
          {tickets.length === 0 ? (
            <p className="text-sm text-ink-2">{copy.ticketEmpty}</p>
          ) : (
            <ul className="space-y-3">
              {[...tickets]
                .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                .map((ticket) => (
                  <li className="rounded-2xl border border-line p-3" key={ticket.id}>
                    <div className="flex flex-wrap justify-between gap-2">
                      <h3 className="h3">{ticket.subject}</h3>
                      <span className="pill">
                        {ticket.status === "open" ? copy.ticketOpen : copy.ticketClosed}
                      </span>
                    </div>
                    <ul className="mt-2 space-y-2">
                      {messages
                        .filter((message) => message.ticketId === ticket.id)
                        .sort((a, b) => a.createdAt.localeCompare(b.createdAt))
                        .map((message) => (
                          <li key={message.id} className="rounded-xl bg-surface-2 p-3">
                            <p>{message.body}</p>
                            <p className="mt-1 text-sm text-ink-2">
                              {message.fromSupport ? copy.support : cloud.email} ·{" "}
                              {message.createdAt}
                            </p>
                          </li>
                        ))}
                    </ul>
                    {ticket.status === "open" && (
                      <form
                        className="mt-3 flex flex-wrap gap-2"
                        onSubmit={(event) => sendReply(event, ticket.id)}
                      >
                        <label className="sr-only" htmlFor={`ticket-reply-${ticket.id}`}>
                          {copy.reply}
                        </label>
                        <input
                          id={`ticket-reply-${ticket.id}`}
                          className="field min-w-0 flex-1"
                          required
                          maxLength={4000}
                          value={replies[ticket.id] ?? ""}
                          onChange={(event) =>
                            setReplies((current) => ({
                              ...current,
                              [ticket.id]: event.target.value,
                            }))
                          }
                        />
                        <Btn type="submit" variant="primary">
                          {copy.send}
                        </Btn>
                      </form>
                    )}
                  </li>
                ))}
            </ul>
          )}
        </>
      ) : (
        <p role="alert" className="error-text">
          {copy.syncFailed}: {cloud.error}
        </p>
      )}
    </section>
  );
}
