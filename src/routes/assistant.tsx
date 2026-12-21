import { Link, createFileRoute } from "@tanstack/react-router";
import { Info, Mic, Send } from "lucide-react";
import { useState, type FormEvent } from "react";

import { PlaceCard } from "@/components/rifq/place-bits";
import { SERVICES } from "@/components/rifq/Services";
import { Banner, Page } from "@/components/rifq/ui";
import { useT } from "@/lib/rifq/i18n";
import { assistantReply } from "@/lib/rifq/logic";
import { seo } from "@/lib/rifq/seo";
import { getDb } from "@/lib/rifq/store";

export const Route = createFileRoute("/assistant")({
  head: () =>
    seo("Assistant IA RIFQ — 100 % local", "Assistant à règles locales : trouvez un lieu accessible par quartier, rampe, ascenseur ou toilettes adaptées."),
  component: AssistantPage,
});

type Answer = ReturnType<typeof assistantReply>;
interface Msg {
  id: number;
  me: boolean;
  text: string;
  answer?: Answer;
}

function AssistantPage() {
  const { t } = useT();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [voice, setVoice] = useState(false);

  const ask = (question: string) => {
    const q = question.trim();
    if (!q) return;
    const answer = assistantReply(q, getDb().places);
    const reply =
      answer.results.length > 0
        ? t("as_found", { n: answer.results.length })
        : answer.service
          ? t("as_service")
          : t("as_none");
    setMsgs((m) => [...m, { id: m.length, me: true, text: q }, { id: m.length + 1, me: false, text: reply, answer }]);
    setText("");
  };
  const submit = (e: FormEvent) => {
    e.preventDefault();
    ask(text);
  };

  return (
    <Page title={t("assistant")}>
      <Banner icon={<Info />}>{t("as_local")}</Banner>
      <ul role="log" aria-live="polite" aria-label={t("assistant")} className="space-y-3">
        <li className="card me-6">{t("as_hello")}</li>
        {msgs.map((m) => {
          const a = m.answer;
          const svc = SERVICES.find((s) => s.id === a?.service);
          return (
            <li key={m.id} className={m.me ? "ms-6 rounded-3xl bg-primary px-4 py-3 text-on-primary" : "me-6 space-y-2"}>
              <span className="sr-only">{m.me ? t("you") : t("assistant")}: </span>
              {m.me ? m.text : <p className="card">{m.text}</p>}
              {a && a.results.slice(0, 4).map((p) => <PlaceCard key={p.id} place={p} />)}
              {a && a.results.length > 0 && (
                <Link
                  to="/map"
                  className="btn btn-secondary w-full"
                  search={{
                    view: "list",
                    ...(a.district ? { district: a.district } : {}),
                    ...(a.cat ? { cat: a.cat } : {}),
                    ...(a.crit ? { crit: a.crit } : {}),
                  }}
                >
                  {t("as_see_all", { n: a.results.length })}
                </Link>
              )}
              {svc && (
                <Link to="/services/$id" params={{ id: svc.id }} className="btn btn-secondary w-full">
                  <svc.icon aria-hidden />
                  {svc.name}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      <div role="group" aria-label={t("as_chips")} className="flex flex-wrap gap-2">
        {(["as_chip1", "as_chip2", "as_chip3", "as_chip4"] as const).map((k) => (
          <button key={k} type="button" className="chip" onClick={() => ask(t(k))}>
            {t(k)}
          </button>
        ))}
      </div>
      <form onSubmit={submit} className="flex gap-2">
        <label htmlFor="ask" className="sr-only">
          {t("as_ph")}
        </label>
        <input id="ask" className="field min-w-0 flex-1" value={text} onChange={(e) => setText(e.target.value)} placeholder={t("as_ph")} />
        <button type="button" className="btn btn-secondary" aria-label={t("as_voice")} aria-pressed={voice} onClick={() => setVoice((v) => !v)}>
          <Mic aria-hidden />
        </button>
        <button type="submit" className="btn btn-primary" aria-label={t("send")}>
          <Send className="rtl:-scale-x-100" aria-hidden />
        </button>
      </form>
      <p role="status" className="text-sm text-ink-2">
        {voice ? t("as_voice_note") : ""}
      </p>
    </Page>
  );
}
