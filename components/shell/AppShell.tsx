"use client";

import clsx from "clsx";
import {
  Bell,
  ChevronDown,
  ChevronRight,
  Download,
  LayoutGrid,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  Shield,
  UserRound,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { CURRENT_USER, NOTIFICATIONS } from "@/lib/data";
import { Avatar } from "@/components/ui/primitives";
import { Dropdown } from "@/components/ui/Dropdown";
import { UIProvider } from "@/components/modals/UIProvider";
import { useUI } from "@/components/ui/ui-context";
import { Logo } from "./Logo";
import { HeaderSearch, SearchOverlay } from "./GlobalSearch";
import { MAIN_NAV, isActive } from "./nav";

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <UIProvider>
      <Chrome>{children}</Chrome>
    </UIProvider>
  );
}

function Chrome({ children }: { children: ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setMenuOpen(false), [pathname]);

  return (
    <div className="min-h-dvh">
      <DesktopHeader onSearch={() => setSearchOpen(true)} />
      <MobileTopBar onSearch={() => setSearchOpen(true)} onMenu={() => setMenuOpen(true)} />
      <div className="pb-[calc(84px+env(safe-area-inset-bottom))] lg:pb-0">{children}</div>
      <BottomNav />
      <MobileFab />
      {menuOpen && <MobileMenu onClose={() => setMenuOpen(false)} />}
      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
    </div>
  );
}

const unread = NOTIFICATIONS.filter((n) => n.unread).length;

/* ───────── Desktop: header orizontal fix ───────── */
function DesktopHeader({ onSearch }: { onSearch: () => void }) {
  const pathname = usePathname();
  const router = useRouter();
  const ui = useUI();
  return (
    <header className="sticky top-0 z-50 hidden border-b border-white/[0.06] bg-navy-950/[0.97] backdrop-blur-md lg:block">
      <div className="mx-auto flex h-[68px] max-w-[1680px] items-center gap-4 px-5 xl:gap-6 xl:px-8">
        <Logo slogan className="pr-1" />
        <span className="-ml-2 hidden rounded-md bg-sun-400 px-1.5 py-0.5 text-[10.5px] font-extrabold tracking-wide text-navy-950 2xl:inline">CRM</span>
        <span className="h-8 w-px bg-white/10" />

        <nav className="flex items-center gap-1" aria-label="Navigare principală">
          {MAIN_NAV.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                prefetch={item.href === "/" ? false : undefined}
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={clsx(
                  "inline-flex h-10 items-center gap-2 rounded-xl px-3 text-[13.5px] font-semibold transition-colors 2xl:px-3.5",
                  active ? "bg-sun-400 text-navy-950 shadow-cta" : "text-white/75 hover:bg-white/[0.07] hover:text-white",
                )}
              >
                <Icon className="hidden h-[18px] w-[18px] xl:block" strokeWidth={active ? 2.3 : 1.9} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:gap-3">
          <HeaderSearch className="hidden w-[200px] xl:block 2xl:w-[240px] min-[1760px]:w-[280px]" />
          <button type="button" onClick={onSearch} className="btn btn-icon rounded-xl text-white/80 hover:bg-white/10 hover:text-white xl:hidden" aria-label="Caută">
            <Search className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => ui.open("notifications")} className="btn btn-icon relative rounded-xl text-white/80 hover:bg-white/10 hover:text-white" aria-label={`Notificări (${unread} necitite)`}>
            <Bell className="h-5 w-5" />
            <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#ff2a4f] px-1 text-[10px] font-bold text-white ring-2 ring-navy-950">{unread}</span>
          </button>
          <span className="h-8 w-px bg-white/10" />
          <Dropdown
            width={260}
            trigger={({ toggle, open }) => (
              <button type="button" onClick={toggle} className={clsx("flex items-center gap-2.5 rounded-xl py-1 pr-2 pl-1 text-left transition hover:bg-white/[0.07]", open && "bg-white/[0.07]")}>
                <Avatar name={CURRENT_USER.name} color="bg-gradient-to-br from-magenta to-tangerine" size={34} />
                <span className="hidden leading-tight min-[1760px]:block">
                  <span className="block text-[13px] font-semibold text-white">{CURRENT_USER.name}</span>
                  <span className="block text-[11.5px] text-white/50">{CURRENT_USER.role}</span>
                </span>
                <ChevronDown className="h-4 w-4 text-white/50" />
              </button>
            )}
            items={[
              { heading: `${CURRENT_USER.name} · ${CURRENT_USER.role}` },
              { label: "Profilul meu", icon: UserRound, onClick: () => router.push("/setari?tab=utilizatori") },
              { label: "Setări", icon: Settings, onClick: () => router.push("/setari") },
              { label: "Roluri și permisiuni", icon: Shield, onClick: () => router.push("/setari?tab=utilizatori") },
              { label: "Instalează aplicația", icon: Download, onClick: () => ui.open("installPwa") },
              { label: "Galerie ecrane & popup-uri", icon: LayoutGrid, onClick: () => router.push("/machete") },
              { divider: true },
              { label: "Deconectare", icon: LogOut, danger: true },
            ]}
          />
          <button type="button" onClick={() => ui.open("newOrder")} className="btn btn-primary ml-1 h-10 px-3.5 xl:px-4">
            <Plus className="h-[18px] w-[18px]" strokeWidth={2.6} />
            <span className="hidden xl:inline">Comandă nouă</span>
          </button>
        </div>
      </div>
    </header>
  );
}

/* ───────── PWA / mobil ───────── */
function MobileTopBar({ onSearch, onMenu }: { onSearch: () => void; onMenu: () => void }) {
  const ui = useUI();
  return (
    <header className="sticky top-0 z-50 border-b border-white/[0.06] bg-navy-950 pt-[env(safe-area-inset-top)] lg:hidden">
      <div className="flex h-14 items-center gap-1 px-3 sm:px-5">
        <Logo size="sm" slogan={false} />
        <div className="ml-auto flex items-center">
          <button type="button" onClick={onSearch} className="btn btn-icon h-10 w-10 rounded-xl text-white/85 hover:bg-white/10" aria-label="Caută">
            <Search className="h-5 w-5" />
          </button>
          <button type="button" onClick={() => ui.open("notifications")} className="btn btn-icon relative h-10 w-10 rounded-xl text-white/85 hover:bg-white/10" aria-label="Notificări">
            <Bell className="h-5 w-5" />
            <span className="absolute top-2 right-2 h-2.5 w-2.5 rounded-full bg-[#ff2a4f] ring-2 ring-navy-950" />
          </button>
          <button type="button" onClick={onMenu} className="btn btn-icon h-10 w-10 rounded-xl text-white/85 hover:bg-white/10" aria-label="Meniu">
            <Menu className="h-[22px] w-[22px]" />
          </button>
        </div>
      </div>
    </header>
  );
}

function BottomNav() {
  const pathname = usePathname();
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-50 border-t border-line bg-white/95 backdrop-blur-md lg:hidden" aria-label="Navigare mobilă">
      <div className="mx-auto grid h-[68px] max-w-xl grid-cols-5 px-1.5">
        {MAIN_NAV.filter((n) => n.mobile).map((item) => {
          const active = isActive(pathname, item.href);
          const Icon = item.icon;
          return (
            <Link key={item.href} href={item.href} prefetch={item.href === "/" ? false : undefined} className="flex flex-col items-center justify-center gap-1" aria-current={active ? "page" : undefined}>
              <span className={clsx("flex h-8 w-12 items-center justify-center rounded-xl transition", active ? "bg-sun-400 text-navy-950 shadow-cta" : "text-navy-400")}>
                <Icon className="h-[20px] w-[20px]" strokeWidth={active ? 2.3 : 1.9} />
              </span>
              <span className={clsx("text-[10.5px] font-semibold", active ? "text-ink" : "text-muted")}>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function MobileFab() {
  const ui = useUI();
  const pathname = usePathname();
  if (pathname.startsWith("/comenzi/")) return null;
  return (
    <button
      type="button"
      onClick={() => ui.open("newOrder")}
      className="fixed right-4 bottom-[calc(84px+env(safe-area-inset-bottom))] z-40 flex h-14 w-14 items-center justify-center rounded-2xl bg-sun-400 text-navy-950 shadow-[0_10px_24px_-8px_rgb(247_185_0/0.9),0_0_0_4px_rgb(255_255_255/0.9)] active:scale-95 lg:hidden"
      aria-label="Comandă nouă"
    >
      <Plus className="h-7 w-7" strokeWidth={2.6} />
    </button>
  );
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  const ui = useUI();
  const router = useRouter();
  const go = (href: string) => {
    onClose();
    router.push(href);
  };
  const Row = ({ icon: Icon, label, sub, onClick, badge }: { icon: typeof Bell; label: string; sub?: string; onClick: () => void; badge?: ReactNode }) => (
    <button type="button" onClick={onClick} className="flex w-full items-center gap-3.5 rounded-2xl px-3 py-3 text-left hover:bg-navy-50">
      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[14.5px] font-semibold">{label}</span>
        {sub && <span className="block text-[12px] text-muted">{sub}</span>}
      </span>
      {badge}
      <ChevronRight className="h-4 w-4 text-subtle" />
    </button>
  );
  return (
    <div className="fixed inset-0 z-[70] lg:hidden">
      <div className="absolute inset-0 animate-fade-in bg-navy-950/55 backdrop-blur-[3px]" onClick={onClose} />
      <aside className="absolute inset-x-0 bottom-0 max-h-[90dvh] animate-sheet-in overflow-y-auto rounded-t-[28px] bg-white pb-[calc(16px+env(safe-area-inset-bottom))]">
        <div className="mx-auto mt-2.5 h-1.5 w-10 rounded-full bg-navy-200" />
        <div className="flex items-center gap-3 px-5 pt-4 pb-4">
          <Avatar name={CURRENT_USER.name} color="bg-gradient-to-br from-magenta to-tangerine" size={46} />
          <div className="min-w-0 flex-1">
            <p className="text-[16px] font-bold">{CURRENT_USER.name}</p>
            <p className="text-[12.5px] text-muted">{CURRENT_USER.role} · un.print Chișinău</p>
          </div>
          <button type="button" onClick={onClose} className="btn btn-ghost btn-icon rounded-full" aria-label="Închide meniul">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="px-5">
          <button type="button" onClick={() => { onClose(); ui.open("newOrder"); }} className="btn btn-primary btn-lg w-full">
            <Plus className="h-5 w-5" strokeWidth={2.6} /> Comandă nouă
          </button>
        </div>
        <div className="mt-3 px-2">
          <Row icon={Settings} label="Setări" sub="Companie, utilizatori, documente, backup" onClick={() => go("/setari")} />
          <Row icon={Bell} label="Notificări" sub={`${unread} necitite`} onClick={() => { onClose(); ui.open("notifications"); }} badge={<span className="badge bg-rose-50 text-rose-700">{unread}</span>} />
          <Row icon={Download} label="Instalează aplicația" sub="Acces rapid de pe ecranul principal" onClick={() => { onClose(); ui.open("installPwa"); }} />
          <Row icon={LayoutGrid} label="Galerie ecrane & popup-uri" sub="Toate machetele interfeței" onClick={() => go("/machete")} />
          <Row icon={UserRound} label="Profilul meu" onClick={() => go("/setari?tab=utilizatori")} />
        </div>
        <div className="mx-5 mt-2 border-t border-line pt-3">
          <button type="button" className="flex w-full items-center gap-3 rounded-2xl px-1 py-2.5 text-[14px] font-semibold text-rose-600">
            <LogOut className="h-5 w-5" /> Deconectare
          </button>
        </div>
      </aside>
    </div>
  );
}
