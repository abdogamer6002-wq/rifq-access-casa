import * as Dialog from "@radix-ui/react-dialog";
import { motion, type PanInfo } from "framer-motion";
import { Check, CircleAlert, Star, X } from "lucide-react";
import { useContext, useId, type ButtonHTMLAttributes, type ReactNode } from "react";

import { useT } from "@/lib/rifq/i18n";
import { useA11y } from "@/lib/rifq/a11y";
import { cn } from "@/lib/utils";

import { PortalContext } from "./ui-context";

export const EASE = [0.22, 1, 0.36, 1] as const;

type Variant = "primary" | "secondary" | "ghost" | "danger" | "gold";

export function Btn({
  variant = "secondary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" {...props} className={cn("btn", `btn-${variant}`, className)} />;
}

export function Chip({
  pressed,
  onClick,
  disabled = false,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      className="chip"
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
    >
      {pressed && <Check aria-hidden />}
      {children}
    </button>
  );
}

/** Group of toggle buttons; the pressed one carries a check icon as well as colour. */
export function Segmented<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string; disabled?: boolean }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {options.map((o) => (
        <Chip
          key={String(o.value)}
          pressed={o.value === value}
          disabled={o.disabled ?? false}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </Chip>
      ))}
    </div>
  );
}

export function Toggle({
  label,
  hint,
  checked,
  onChange,
}: {
  label: string;
  hint?: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  const id = useId();
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="min-w-0 flex-1">
        <span id={id} className="font-medium">
          {label}
        </span>
        {hint && <p className="text-sm text-ink-2">{hint}</p>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-labelledby={id}
        onClick={() => onChange(!checked)}
        className="flex min-h-[48px] min-w-[56px] shrink-0 items-center rounded-full"
      >
        <span
          className={cn(
            "flex h-8 w-14 items-center rounded-full border border-line p-0.5",
            checked ? "justify-end bg-primary" : "justify-start bg-surface",
          )}
        >
          <span
            className={cn(
              "grid size-6 place-items-center rounded-full",
              checked ? "bg-on-primary text-primary" : "bg-ink-2 text-surface",
            )}
          >
            {checked ? (
              <Check className="size-4" aria-hidden />
            ) : (
              <X className="size-4" aria-hidden />
            )}
          </span>
        </span>
      </button>
    </div>
  );
}

type Tone = "info" | "alert" | "error" | "ok";
const TONE: Record<Tone, string> = {
  info: "text-ink",
  alert: "text-alert",
  error: "text-error",
  ok: "text-primary",
};

/** Message with icon + text (never colour alone). */
export function Banner({
  tone = "info",
  icon,
  children,
}: {
  tone?: Tone;
  icon: ReactNode;
  children: ReactNode;
}) {
  return (
    <div role="note" className="card flex gap-3 !p-3">
      <span className={cn("mt-0.5 shrink-0 [&_svg]:size-5", TONE[tone])} aria-hidden>
        {icon}
      </span>
      <div className="min-w-0 flex-1 text-sm">{children}</div>
    </div>
  );
}

export function ErrorText({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="error-text">
      <CircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{children}</span>
    </p>
  );
}

/** Label + control + inline error wired with aria-describedby. */
export function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string | null;
  children: (p: {
    id: string;
    "aria-describedby": string | undefined;
    "aria-invalid": boolean;
  }) => ReactNode;
}) {
  const id = useId();
  const described = [hint ? `${id}-h` : "", error ? `${id}-e` : ""].filter(Boolean).join(" ");
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-medium">
        {label}
      </label>
      {hint && (
        <p id={`${id}-h`} className="mb-1 text-sm text-ink-2">
          {hint}
        </p>
      )}
      {children({ id, "aria-describedby": described || undefined, "aria-invalid": Boolean(error) })}
      {error && <ErrorText id={`${id}-e`}>{error}</ErrorText>}
    </div>
  );
}

/** Native radio inputs styled as cards: arrow keys, Space and screen readers work out of the box. */
export function RadioCards<T extends string | number>({
  legend,
  options,
  value,
  onChange,
  compact = false,
  error,
}: {
  legend: string;
  options: { value: T; label: string; icon?: ReactNode; sr?: string }[];
  value: T | null;
  onChange: (v: T) => void;
  compact?: boolean;
  error?: string | null;
}) {
  const name = useId();
  return (
    <fieldset aria-describedby={error ? `${name}-e` : undefined}>
      <legend className="mb-2 font-medium">{legend}</legend>
      <div
        className={
          compact
            ? "flex flex-wrap gap-2"
            : "grid grid-cols-[repeat(auto-fill,minmax(min(100%,9.5rem),1fr))] gap-2"
        }
      >
        {options.map((o) => (
          <label
            key={String(o.value)}
            className={cn("radio-card", compact && "justify-center !px-2 font-semibold")}
          >
            <input
              type="radio"
              className="sr-only"
              name={name}
              checked={value === o.value}
              onChange={() => onChange(o.value)}
            />
            {o.icon}
            <span className="min-w-0">
              {o.label}
              {o.sr && <span className="sr-only"> {o.sr}</span>}
            </span>
            {!compact && value === o.value && <Check className="ms-auto" aria-hidden />}
          </label>
        ))}
      </div>
      {error && <ErrorText id={`${name}-e`}>{error}</ErrorText>}
    </fieldset>
  );
}

export function Stars({ value }: { value: number }) {
  const { t } = useT();
  return (
    <span className="inline-flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={cn("size-4", n <= value ? "fill-current text-alert" : "text-ink-2")}
          aria-hidden
        />
      ))}
      <span className="sr-only">{t("n_stars", { n: value })}</span>
    </span>
  );
}

type Side = "bottom" | "end" | "center" | "full";
const POSITION: Record<Side, string> = {
  bottom: "absolute inset-x-0 bottom-0 max-h-[92%] rounded-t-3xl",
  end: "absolute inset-y-0 end-0 w-[min(23rem,92%)]",
  center: "relative max-h-full w-full max-w-md rounded-3xl",
  full: "absolute inset-0",
};

/**
 * Accessible dialog rendered inside the phone frame. Radix supplies the focus trap,
 * Escape handling and focus restoration; framer-motion animates transform/opacity only.
 */
export function Modal({
  open,
  onClose,
  title,
  side = "bottom",
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  side?: Side;
  children: ReactNode;
}) {
  const container = useContext(PortalContext);
  const { t, dir } = useT();
  const a = useA11y();
  const motionDisabled = a.reduceMotion || a.reduceTransparency || a.hc;
  const sign = dir === "rtl" ? -1 : 1;
  const from =
    side === "end"
      ? { x: `${100 * sign}%` }
      : side === "bottom"
        ? { y: 48, opacity: 0 }
        : side === "center"
          ? { scale: 0.96, opacity: 0 }
          : { opacity: 0 };
  const swipe =
    side === "end"
      ? {
          drag: "x" as const,
          dragConstraints: { left: 0, right: 0 },
          dragElastic: sign === 1 ? { left: 0, right: 0.7 } : { left: 0.7, right: 0 },
          onDragEnd: (_e: unknown, info: PanInfo) => {
            if (info.offset.x * sign > 80) onClose();
          },
        }
      : {};
  return (
    <Dialog.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Dialog.Portal container={container}>
        <Dialog.Overlay className="absolute inset-0 z-50 bg-black/55" />
        <div
          className={cn(
            "pointer-events-none absolute inset-0 z-50",
            side === "center" && "flex items-center justify-center p-4",
          )}
        >
          <Dialog.Content asChild aria-describedby={undefined}>
            <motion.div
              initial={motionDisabled ? false : { ...from, filter: "blur(4px)" }}
              animate={{ x: 0, y: 0, scale: 1, opacity: 1, filter: "blur(0px)" }}
              transition={{ duration: motionDisabled ? 0 : 0.375, ease: EASE }}
              {...swipe}
              className={cn(
                "sheet ambient pointer-events-auto overflow-y-auto p-4 text-ink",
                POSITION[side],
              )}
            >
              <div className="mb-3 flex items-start gap-2">
                <Dialog.Title className="h2 min-w-0 flex-1 pt-2">{title}</Dialog.Title>
                <Dialog.Close className="icon-btn" aria-label={t("close")}>
                  <X aria-hidden />
                </Dialog.Close>
              </div>
              {children}
            </motion.div>
          </Dialog.Content>
        </div>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const { t } = useT();
  return (
    <Modal open={open} onClose={onClose} title={title} side="center">
      <p>{message}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <Btn variant="danger" className="flex-1" onClick={onConfirm}>
          {confirmLabel}
        </Btn>
        <Btn className="flex-1" onClick={onClose}>
          {t("cancel")}
        </Btn>
      </div>
    </Modal>
  );
}

/** Static stepper (no animation): the current step is exposed with aria-current. */
export function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="space-y-1">
      {steps.map((s, i) => (
        <li
          key={s}
          aria-current={i === current ? "step" : undefined}
          className={cn(
            "flex items-center gap-2",
            i === current ? "font-semibold text-ink" : "text-ink-2",
          )}
        >
          <span
            className={cn(
              "grid size-7 shrink-0 place-items-center rounded-full border border-line text-sm",
              i <= current && "bg-primary text-on-primary",
            )}
            aria-hidden
          >
            {i < current ? <Check className="size-4" /> : i + 1}
          </span>
          {s}
        </li>
      ))}
    </ol>
  );
}

export function Page({
  title,
  intro,
  children,
}: {
  title: string;
  intro?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-4 pt-4">
      <div>
        <h1 className="h1">{title}</h1>
        {intro && <p className="mt-1 text-ink-2">{intro}</p>}
      </div>
      {children}
    </div>
  );
}
