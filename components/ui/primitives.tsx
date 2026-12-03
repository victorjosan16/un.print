"use client";

import clsx from "clsx";
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Coffee,
  CreditCard,
  FileText,
  Flag,
  FolderOpen,
  GalleryVerticalEnd,
  HardHat,
  Image as ImageIcon,
  ShoppingBag,
  Shirt,
  Signpost,
  Sticker,
  Tag,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { ORDER_STATUS, PRIORITY, STOCK_STATUS, type OrderStatus, type Priority, type StockStatus } from "@/lib/status";
import { initials } from "@/lib/format";
import type { ServiceKind } from "@/lib/data";

/* ───────── Badges ───────── */
export function StatusBadge({ status, className }: { status: OrderStatus; className?: string }) {
  const s = ORDER_STATUS[status];
  return (
    <span className={clsx("badge", s.badge, className)}>
      <span className={clsx("h-1.5 w-1.5 rounded-full", s.dot)} />
      {s.label}
    </span>
  );
}
export function StockBadge({ status }: { status: StockStatus }) {
  const s = STOCK_STATUS[status];
  return <span className={clsx("badge", s.badge)}>{s.label}</span>;
}
export function PriorityBadge({ priority }: { priority: Priority }) {
  const p = PRIORITY[priority];
  return <span className={clsx("badge", p.badge)}>{p.label}</span>;
}
export function Badge({ tone = "slate", children, className }: { tone?: "slate" | "green" | "amber" | "red" | "violet" | "sky" | "navy" | "yellow"; children: ReactNode; className?: string }) {
  const tones = {
    slate: "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200",
    green: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200",
    amber: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200",
    red: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200",
    violet: "bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200",
    sky: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200",
    navy: "bg-navy-900 text-white",
    yellow: "bg-sun-100 text-navy-900 ring-1 ring-inset ring-sun-300",
  };
  return <span className={clsx("badge", tones[tone], className)}>{children}</span>;
}

/* ───────── Delta ───────── */
export function Delta({ value, suffix, invert }: { value: number; suffix?: string; invert?: boolean }) {
  const good = invert ? value < 0 : value >= 0;
  const Icon = value >= 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span className="inline-flex items-center gap-1.5 text-[12px] text-muted">
      <span className={clsx("inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 font-bold num", good ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700")}>
        <Icon className="h-3.5 w-3.5" strokeWidth={2.5} />
        {value > 0 ? "+" : ""}
        {value.toLocaleString("ro-RO", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}%
      </span>
      {suffix}
    </span>
  );
}

/* ───────── Avatar ───────── */
export function Avatar({ name, color = "bg-navy-800", size = 32, ring }: { name: string; color?: string; size?: number; ring?: boolean }) {
  return (
    <span
      className={clsx("inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white", color, ring && "ring-2 ring-white")}
      style={{ width: size, height: size, fontSize: Math.max(10, size * 0.36) }}
      title={name}
    >
      {initials(name)}
    </span>
  );
}

/* ───────── Icon tiles ───────── */
const TILE_TONES = {
  navy: "bg-navy-50 text-navy-700",
  pink: "bg-pink-50 text-magenta",
  yellow: "bg-sun-50 text-sun-600",
  sky: "bg-sky-50 text-cyan",
  violet: "bg-violet-50 text-violet-600",
  green: "bg-emerald-50 text-emerald-600",
  orange: "bg-orange-50 text-tangerine",
  red: "bg-rose-50 text-rose-600",
} as const;
export type Tone = keyof typeof TILE_TONES;

export function IconTile({ icon: Icon, tone = "navy", size = 44, className }: { icon: LucideIcon; tone?: Tone; size?: number; className?: string }) {
  return (
    <span className={clsx("inline-flex shrink-0 items-center justify-center rounded-xl", TILE_TONES[tone], className)} style={{ width: size, height: size }}>
      <Icon style={{ width: size * 0.48, height: size * 0.48 }} strokeWidth={1.9} />
    </span>
  );
}

const SERVICE_ICON: Record<ServiceKind, [LucideIcon, Tone]> = {
  flyer: [FileText, "sky"],
  card: [CreditCard, "navy"],
  sticker: [Sticker, "pink"],
  banner: [Flag, "orange"],
  rollup: [GalleryVerticalEnd, "violet"],
  mug: [Coffee, "yellow"],
  tshirt: [Shirt, "orange"],
  cap: [HardHat, "pink"],
  brochure: [BookOpen, "sky"],
  calendar: [CalendarDays, "green"],
  poster: [ImageIcon, "violet"],
  folder: [FolderOpen, "navy"],
  label: [Tag, "green"],
  sign: [Signpost, "orange"],
  bag: [ShoppingBag, "yellow"],
};
export function ServiceIcon({ kind, size = 36 }: { kind: ServiceKind; size?: number }) {
  const [Icon, tone] = SERVICE_ICON[kind];
  return <IconTile icon={Icon} tone={tone} size={size} className="rounded-lg" />;
}

/* ───────── Card ───────── */
export function Card({ className, children, pad = true }: { className?: string; children: ReactNode; pad?: boolean }) {
  return <section className={clsx("card", pad && "card-pad", className)}>{children}</section>;
}
export function CardHeader({ icon: Icon, title, sub, action, className }: { icon?: LucideIcon; title: ReactNode; sub?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={clsx("mb-4 flex items-start justify-between gap-3", className)}>
      <div className="flex min-w-0 items-center gap-2.5">
        {Icon && <Icon className="h-[18px] w-[18px] shrink-0 text-navy-700" strokeWidth={2} />}
        <div className="min-w-0">
          <h3 className="card-title truncate">{title}</h3>
          {sub && <p className="card-sub mt-0.5">{sub}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

/* ───────── Form bits ───────── */
export function Field({ label, hint, children, className, required }: { label: string; hint?: string; children: ReactNode; className?: string; required?: boolean }) {
  return (
    <label className={clsx("block", className)}>
      <span className="label">
        {label}
        {required && <span className="ml-0.5 text-rose-500">*</span>}
      </span>
      {children}
      {hint && <span className="hint block">{hint}</span>}
    </label>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={clsx("relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors", checked ? "bg-emerald-500" : "bg-navy-200")}
    >
      <span className={clsx("inline-block h-5 w-5 rounded-full bg-white shadow transition-transform", checked ? "translate-x-[22px]" : "translate-x-0.5")} />
    </button>
  );
}

export function Checkbox({ checked, onChange, label, sub }: { checked: boolean; onChange: (v: boolean) => void; label?: ReactNode; sub?: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 select-none">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 h-[18px] w-[18px] shrink-0 cursor-pointer rounded-md accent-navy-900" />
      {(label || sub) && (
        <span className="min-w-0">
          {label && <span className="block text-[13.5px] font-semibold text-ink">{label}</span>}
          {sub && <span className="block text-[12px] text-muted">{sub}</span>}
        </span>
      )}
    </label>
  );
}

export function Segmented<T extends string>({ value, onChange, options, size = "md", className }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode }[]; size?: "sm" | "md"; className?: string }) {
  return (
    <div className={clsx("inline-flex rounded-xl bg-navy-50 p-1 ring-1 ring-inset ring-line", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={clsx(
            "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg font-semibold whitespace-nowrap transition",
            size === "sm" ? "h-7 px-2.5 text-[12px]" : "h-8 px-3.5 text-[13px]",
            value === o.value ? "bg-white text-ink shadow-[0_1px_3px_rgb(15_27_58/0.12)]" : "text-muted hover:text-ink",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** Underline tabs, horizontally scrollable on small screens. */
export function Tabs<T extends string>({ value, onChange, tabs, className }: { value: T; onChange: (v: T) => void; tabs: { value: T; label: ReactNode; count?: number; icon?: LucideIcon }[]; className?: string }) {
  return (
    <div className={clsx("scroll-x -mb-px flex gap-1", className)}>
      {tabs.map((t) => {
        const active = value === t.value;
        const Icon = t.icon;
        return (
          <button
            key={t.value}
            type="button"
            onClick={() => onChange(t.value)}
            className={clsx(
              "relative inline-flex h-11 shrink-0 items-center gap-2 px-3 text-[13.5px] font-semibold transition-colors",
              active ? "text-ink" : "text-muted hover:text-ink",
            )}
          >
            {Icon && <Icon className="h-4 w-4" strokeWidth={2} />}
            {t.label}
            {t.count !== undefined && (
              <span className={clsx("rounded-full px-1.5 py-0.5 text-[11px] leading-none font-bold num", active ? "bg-navy-900 text-white" : "bg-navy-100 text-navy-600")}>
                {t.count.toLocaleString("ro-RO")}
              </span>
            )}
            <span className={clsx("absolute inset-x-2 bottom-0 h-[3px] rounded-full transition", active ? "bg-sun-400" : "bg-transparent")} />
          </button>
        );
      })}
    </div>
  );
}

export function Progress({ value, tone = "navy", className }: { value: number; tone?: "navy" | "green" | "amber" | "red" | "yellow" | "sky" | "violet" | "pink"; className?: string }) {
  const tones = { navy: "bg-navy-800", green: "bg-emerald-500", amber: "bg-amber-500", red: "bg-rose-500", yellow: "bg-sun-400", sky: "bg-cyan", violet: "bg-violet-600", pink: "bg-magenta" };
  return (
    <div className={clsx("h-1.5 w-full overflow-hidden rounded-full bg-navy-100", className)}>
      <div className={clsx("h-full rounded-full", tones[tone])} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <IconTile icon={Icon} tone="navy" size={52} />
      <p className="mt-4 text-[15px] font-bold">{title}</p>
      <p className="mt-1 max-w-sm text-[13px] text-muted">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

/** Label / value pair used in detail panels. */
export function KV({ k, v, className }: { k: ReactNode; v: ReactNode; className?: string }) {
  return (
    <div className={clsx("flex items-start justify-between gap-4 py-2 text-[13px]", className)}>
      <span className="text-muted">{k}</span>
      <span className="text-right font-semibold text-ink">{v}</span>
    </div>
  );
}
