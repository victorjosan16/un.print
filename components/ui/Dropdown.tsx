"use client";

import clsx from "clsx";
import type { LucideIcon } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";

export type MenuItem =
  | { label: string; icon?: LucideIcon; onClick?: () => void; danger?: boolean; hint?: string }
  | { divider: true }
  | { heading: string };

export function Dropdown({
  trigger,
  items,
  align = "right",
  width = 220,
  className,
  children,
}: {
  trigger: (props: { open: boolean; toggle: () => void }) => ReactNode;
  items?: MenuItem[];
  align?: "left" | "right";
  width?: number;
  className?: string;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className={clsx("relative inline-flex", className)}>
      {trigger({ open, toggle: () => setOpen((v) => !v) })}
      {open && (
        <div
          className={clsx("absolute top-full z-[60] mt-2 animate-pop-in rounded-2xl border border-line bg-white p-1.5 text-ink shadow-raise", align === "right" ? "right-0" : "left-0")}
          style={{ width }}
          onClick={() => setOpen(false)}
        >
          {children}
          {items?.map((it, i) => {
            if ("divider" in it) return <div key={i} className="my-1.5 h-px bg-line" />;
            if ("heading" in it)
              return (
                <p key={i} className="px-2.5 pt-1.5 pb-1 text-[11px] font-bold tracking-wide text-subtle uppercase">
                  {it.heading}
                </p>
              );
            const Icon = it.icon;
            return (
              <button
                key={i}
                type="button"
                onClick={it.onClick}
                className={clsx(
                  "flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition-colors",
                  it.danger ? "text-rose-600 hover:bg-rose-50" : "text-ink hover:bg-navy-50",
                )}
              >
                {Icon && <Icon className={clsx("h-4 w-4", it.danger ? "text-rose-500" : "text-muted")} strokeWidth={2} />}
                <span className="flex-1">{it.label}</span>
                {it.hint && <span className="text-[11px] text-subtle">{it.hint}</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
