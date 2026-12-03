"use client";

import clsx from "clsx";
import { ChevronRight, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export function PageContainer({ children, className }: { children: ReactNode; className?: string }) {
  return <main className={clsx("mx-auto w-full max-w-[1680px] px-4 pt-5 pb-10 sm:px-6 lg:pt-7 xl:px-8", className)}>{children}</main>;
}

/**
 * Bandă de subnavigare (sub header-ul principal). Sticky, scrollabilă orizontal.
 */
export function SubNav<T extends string>({
  section,
  icon: Icon,
  crumbs,
  tabs,
  value,
  onChange,
  right,
}: {
  section: string;
  icon: LucideIcon;
  crumbs?: { label: string; href?: string }[];
  tabs?: { value: T; label: string; icon?: LucideIcon; count?: number; href?: string }[];
  value?: T;
  onChange?: (v: T) => void;
  right?: ReactNode;
}) {
  return (
    <div className="sticky top-[calc(56px+env(safe-area-inset-top))] z-40 border-b border-line bg-white/90 backdrop-blur-md lg:top-[68px]">
      <div className="mx-auto flex h-12 max-w-[1680px] items-center gap-4 px-4 sm:px-6 lg:h-[52px] xl:px-8">
        <div className="flex shrink-0 items-center gap-2 text-[13px] font-semibold">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-navy-900 text-sun-400">
            <Icon className="h-4 w-4" strokeWidth={2.2} />
          </span>
          <span className="hidden text-ink sm:inline">{section}</span>
          {crumbs?.map((c) => (
            <span key={c.label} className="flex items-center gap-2">
              <ChevronRight className="h-3.5 w-3.5 text-subtle" />
              {c.href ? (
                <Link href={c.href} className="text-muted hover:text-ink">
                  {c.label}
                </Link>
              ) : (
                <span className="text-ink">{c.label}</span>
              )}
            </span>
          ))}
        </div>
        {tabs && (
          <>
            <span className="hidden h-5 w-px bg-line sm:block" />
            <nav className="scroll-x -mb-px flex h-full min-w-0 flex-1 items-stretch gap-1">
              {tabs.map((t) => {
                const active = value === t.value;
                const TIcon = t.icon;
                const cls = clsx(
                  "relative inline-flex shrink-0 items-center gap-1.5 px-2.5 text-[13px] font-semibold transition-colors",
                  active ? "text-ink" : "text-muted hover:text-ink",
                );
                const inner = (
                  <>
                    {TIcon && <TIcon className="h-4 w-4" strokeWidth={2} />}
                    {t.label}
                    {t.count !== undefined && (
                      <span className={clsx("rounded-full px-1.5 py-0.5 text-[10.5px] leading-none font-bold num", active ? "bg-navy-900 text-white" : "bg-navy-100 text-navy-600")}>{t.count}</span>
                    )}
                    <span className={clsx("absolute inset-x-1.5 bottom-0 h-[3px] rounded-t-full", active ? "bg-sun-400" : "bg-transparent")} />
                  </>
                );
                return t.href ? (
                  <Link key={t.value} href={t.href} className={cls}>
                    {inner}
                  </Link>
                ) : (
                  <button key={t.value} type="button" className={cls} onClick={() => onChange?.(t.value)}>
                    {inner}
                  </button>
                );
              })}
            </nav>
          </>
        )}
        {!tabs && <div className="flex-1" />}
        {right && <div className="hidden shrink-0 items-center gap-2 md:flex">{right}</div>}
      </div>
    </div>
  );
}

export function PageHeader({ title, sub, actions, eyebrow }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode; eyebrow?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-col gap-4 sm:mb-6 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {eyebrow && <div className="mb-1.5 text-[12px] font-semibold text-muted">{eyebrow}</div>}
        <h1 className="text-[22px] leading-tight font-extrabold tracking-[-0.025em] sm:text-[26px]">{title}</h1>
        {sub && <p className="mt-1 text-[13.5px] text-muted">{sub}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 max-md:[&>.btn]:flex-1">{actions}</div>}
    </div>
  );
}

/** Sync a tab value to `?tab=` without a navigation. */
export function setTabParam(tab: string) {
  const url = new URL(window.location.href);
  url.searchParams.set("tab", tab);
  window.history.replaceState(null, "", url);
}
