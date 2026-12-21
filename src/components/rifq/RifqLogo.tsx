import { useT } from "@/lib/rifq/i18n";
import { cn } from "@/lib/utils";

/** Squircle icon: supportive human + wheelchair user under a gold heart arc and pin. */
export function RifqIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("shrink-0", className)} aria-hidden focusable="false">
      <rect x="2" y="2" width="60" height="60" rx="19" fill="var(--brand-navy)" stroke="var(--brand-mist)" strokeWidth="1.5" />
      <path
        d="M16 25C10 13 26 8 32 18c6-10 22-5 16 7"
        fill="none"
        stroke="var(--brand-gold)"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path d="M32 22.5a3.2 3.2 0 0 1 3.2 3.2c0 2.4-3.2 5.3-3.2 5.3s-3.2-2.9-3.2-5.3a3.2 3.2 0 0 1 3.2-3.2z" fill="var(--brand-gold)" />
      <g fill="none" stroke="var(--brand-on)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="22" cy="31" r="3" fill="var(--brand-on)" stroke="none" />
        <path d="M22 37v8h8l4 7" />
        <circle cx="23" cy="48" r="7.5" />
        <circle cx="44" cy="30" r="3" fill="var(--brand-on)" stroke="none" />
        <path d="M44 36v10M44 39l-8 5M44 46l-2 8M44 46l4 8" />
      </g>
    </svg>
  );
}

/** Serif wordmark with a gold map pin inside the Q. */
function Wordmark({ className }: { className?: string }) {
  return (
    <span role="img" aria-label="RIFQ" className={cn("inline-flex items-center font-display font-bold leading-none tracking-wide text-ink", className)} dir="ltr">
      <span aria-hidden>RIF</span>
      <svg viewBox="0 0 24 26" className="ms-[0.04em] h-[1.02em] w-[0.94em]" aria-hidden focusable="false">
        <circle cx="12" cy="12" r="9.2" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M15.5 17.5L21 24.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        <path d="M12 6.6a3.9 3.9 0 0 1 3.9 3.9c0 2.9-3.9 6.6-3.9 6.6s-3.9-3.7-3.9-6.6A3.9 3.9 0 0 1 12 6.6z" fill="var(--brand-gold)" />
      </svg>
    </span>
  );
}

export function RifqLogo({ variant = "full" }: { variant?: "full" | "compact" }) {
  const { t } = useT();
  if (variant === "compact") {
    return (
      <span className="inline-flex min-w-0 items-center gap-2">
        <RifqIcon className="size-10" />
        <Wordmark className="text-2xl" />
      </span>
    );
  }
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <RifqIcon className="size-24" />
      <Wordmark className="text-5xl" />
      <p className="text-ink-2">{t("slogan")}</p>
    </div>
  );
}
