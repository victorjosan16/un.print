"use client";

import clsx from "clsx";
import { X, type LucideIcon } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { IconTile, type Tone } from "./primitives";

const SIZES = {
  sm: "sm:max-w-[440px]",
  md: "sm:max-w-[560px]",
  lg: "sm:max-w-[760px]",
  xl: "sm:max-w-[1040px]",
};

export type ModalShellProps = {
  title: ReactNode;
  sub?: ReactNode;
  icon?: LucideIcon;
  tone?: Tone;
  size?: keyof typeof SIZES;
  /** On phones: full-height sheet instead of content-height sheet. */
  tall?: boolean;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
  headerExtra?: ReactNode;
  bodyClassName?: string;
};

/**
 * Centered dialog on desktop, bottom sheet on phones.
 */
export function Modal({ title, sub, icon, tone = "navy", size = "md", tall, onClose, footer, children, headerExtra, bodyClassName }: ModalShellProps) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true">
      <div className="absolute inset-0 animate-fade-in bg-navy-950/55 backdrop-blur-[3px]" onClick={onClose} />
      <div
        className={clsx(
          "relative flex w-full flex-col overflow-hidden bg-white shadow-pop",
          "max-sm:max-h-[94dvh] max-sm:animate-sheet-in max-sm:rounded-t-[28px]",
          "sm:max-h-[min(88dvh,920px)] sm:animate-pop-in sm:rounded-3xl",
          tall && "max-sm:h-[94dvh]",
          SIZES[size],
        )}
      >
        <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-navy-200 sm:hidden" />
        <header className="flex shrink-0 items-start gap-3.5 border-b border-line px-5 pt-4 pb-4 sm:px-7 sm:pt-6">
          {icon && <IconTile icon={icon} tone={tone} size={42} />}
          <div className="min-w-0 flex-1">
            <h2 className="text-[17px] leading-tight font-bold tracking-[-0.015em] sm:text-[18px]">{title}</h2>
            {sub && <p className="mt-1 text-[13px] text-muted">{sub}</p>}
          </div>
          {headerExtra}
          <button type="button" onClick={onClose} className="btn btn-ghost btn-icon -mt-1 -mr-2 rounded-full" aria-label="Închide">
            <X className="h-5 w-5" />
          </button>
        </header>
        <div className={clsx("min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-7 sm:py-6", bodyClassName)}>{children}</div>
        {footer && (
          <footer className="safe-bottom flex shrink-0 flex-col-reverse gap-2 border-t border-line bg-navy-50/60 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-end sm:px-7 sm:py-4 [&>.btn]:max-sm:h-11 [&>.btn]:max-sm:w-full">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}

/** Compact confirmation dialog with a big centered icon. */
export function ConfirmModal({
  icon,
  tone = "navy",
  title,
  text,
  children,
  onClose,
  confirmLabel,
  confirmClass = "btn-primary",
  onConfirm,
  cancelLabel = "Anulează",
  confirmDisabled,
}: {
  icon: LucideIcon;
  tone?: Tone;
  title: ReactNode;
  text?: ReactNode;
  children?: ReactNode;
  onClose: () => void;
  confirmLabel: string;
  confirmClass?: string;
  onConfirm: () => void;
  cancelLabel?: string;
  confirmDisabled?: boolean;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6" role="alertdialog" aria-modal="true">
      <div className="absolute inset-0 animate-fade-in bg-navy-950/55 backdrop-blur-[3px]" onClick={onClose} />
      <div className="relative w-full overflow-hidden bg-white shadow-pop max-sm:animate-sheet-in max-sm:rounded-t-[28px] sm:max-w-[460px] sm:animate-pop-in sm:rounded-3xl">
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-navy-200 sm:hidden" />
        <button type="button" onClick={onClose} className="btn btn-ghost btn-icon absolute top-4 right-4 rounded-full" aria-label="Închide">
          <X className="h-5 w-5" />
        </button>
        <div className="px-6 pt-7 pb-6 text-center sm:px-8 sm:pt-9">
          <IconTile icon={icon} tone={tone} size={60} className="mx-auto rounded-2xl" />
          <h2 className="mt-5 text-[19px] font-bold tracking-[-0.015em]">{title}</h2>
          {text && <p className="mx-auto mt-2 max-w-[340px] text-[13.5px] leading-relaxed text-muted">{text}</p>}
          {children && <div className="mt-5 text-left">{children}</div>}
        </div>
        <div className="safe-bottom flex flex-col-reverse gap-2 border-t border-line bg-navy-50/60 px-6 py-4 sm:flex-row sm:px-8">
          <button type="button" className="btn btn-secondary flex-1 max-sm:h-11" onClick={onClose}>
            {cancelLabel}
          </button>
          <button type="button" className={clsx("btn flex-1 max-sm:h-11", confirmClass)} onClick={onConfirm} disabled={confirmDisabled}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
