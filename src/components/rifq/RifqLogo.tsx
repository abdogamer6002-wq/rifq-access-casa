import { useT } from "@/lib/rifq/i18n";
import { cn } from "@/lib/utils";

/**
 * Official RIFQ app icon (public/rifq-app-icon.svg). Its artwork is dark navy on transparent,
 * so a neutral white rounded plate keeps its outline readable in Dark and High Contrast themes.
 */
export function RifqIcon({ className }: { className?: string }) {
  return (
    <img
      src="/rifq-app-icon.svg"
      alt="Logo RIFQ"
      width={255}
      height={253}
      decoding="async"
      className={cn("shrink-0 rounded-[24%] object-contain", className)}
      style={{ backgroundColor: "#FFFFFF" }}
    />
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
