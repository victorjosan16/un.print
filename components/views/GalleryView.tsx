"use client";

import {
  BellRing, Boxes, ChartColumn, Download, FileText, House, LayoutGrid, Layers, Lock, PackagePlus, Receipt, RefreshCcw, RotateCcw, Settings, ShoppingBag, Trash2, Truck, UserPlus, Warehouse, type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { IconTile, type Tone } from "@/components/ui/primitives";
import { useUI, type ModalName } from "@/components/ui/ui-context";
import { PageContainer, PageHeader, SubNav } from "@/components/shell/Page";

const MODALS: { n: number; name: ModalName; title: string; desc: string; icon: LucideIcon; tone: Tone; props?: Record<string, unknown> }[] = [
  { n: 1, name: "confirmStatus", title: "Confirmă schimbarea statusului", desc: "Etapă nouă, notificare client, descărcare stoc", icon: RefreshCcw, tone: "orange" },
  { n: 2, name: "newClient", title: "Client nou", desc: "Persoană fizică / juridică, IDNO, adresă", icon: UserPlus, tone: "sky" },
  { n: 3, name: "newOrder", title: "Comandă nouă", desc: "Înregistrare rapidă din orice ecran", icon: ShoppingBag, tone: "yellow" },
  { n: 4, name: "orderDetails", title: "Detalii comandă", desc: "Tab-uri: general, materiale, cheltuieli, plăți", icon: FileText, tone: "sky", props: { id: "00128" } },
  { n: 5, name: "addExpense", title: "Adaugă cheltuială suplimentară", desc: "Transport, design, manoperă externă", icon: Receipt, tone: "pink" },
  { n: 6, name: "addFromStock", title: "Adaugă articol din Depozit", desc: "Rezervare material pe comandă", icon: Boxes, tone: "violet" },
  { n: 7, name: "stockIn", title: "Intrare marfă / aprovizionare", desc: "Recepție pe factură, TVA, preț mediu", icon: Truck, tone: "green" },
  { n: 8, name: "material", title: "Adaugă / editează material", desc: "Nomenclator depozit, prag minim", icon: PackagePlus, tone: "violet" },
  { n: 9, name: "service", title: "Adaugă / editează serviciu", desc: "Preț, rețetă materiale, marjă live", icon: Layers, tone: "yellow" },
  { n: 10, name: "exportReport", title: "Export raport", desc: "PDF, Excel, CSV + conținut", icon: Download, tone: "navy" },
  { n: 11, name: "closeOrder", title: "Confirmă închiderea comenzii", desc: "Verificare plată, arhivare fișiere", icon: Lock, tone: "green" },
  { n: 12, name: "reopenOrder", title: "Redeschidere comandă", desc: "Motiv obligatoriu, status de revenire", icon: RotateCcw, tone: "violet" },
  { n: 13, name: "confirmDelete", title: "Confirmă ștergerea", desc: "Confirmare prin tastare", icon: Trash2, tone: "red" },
  { n: 14, name: "notifications", title: "Notificări", desc: "Necitite, filtre pe tip", icon: BellRing, tone: "pink" },
  { n: 15, name: "installPwa", title: "Instalare PWA", desc: "Android / iPhone, beneficii", icon: Download, tone: "yellow" },
];

const SCREENS: { href: string; title: string; icon: LucideIcon }[] = [
  { href: "/", title: "Dashboard", icon: House },
  { href: "/comenzi", title: "Comenzi", icon: ShoppingBag },
  { href: "/comenzi/noua", title: "Comandă nouă (4 pași)", icon: ShoppingBag },
  { href: "/comenzi/00128", title: "Detalii comandă #00128", icon: FileText },
  { href: "/servicii", title: "Servicii", icon: Layers },
  { href: "/depozit", title: "Depozit", icon: Warehouse },
  { href: "/depozit?tab=inventariere", title: "Depozit · Inventariere", icon: Warehouse },
  { href: "/rapoarte", title: "Rapoarte", icon: ChartColumn },
  { href: "/setari", title: "Setări", icon: Settings },
];

export function GalleryView() {
  const ui = useUI();
  return (
    <>
      <SubNav section="Galerie ecrane & popup-uri" icon={LayoutGrid} />
      <PageContainer>
        <PageHeader title="Galerie ecrane & popup-uri" sub="Toate machetele interfeței un.print CRM. Pe telefon, popup-urile se deschid ca bottom sheet." />
        <h2 className="mb-3 text-[13px] font-bold tracking-wide text-navy-500 uppercase">Popup-uri / modale ({MODALS.length})</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
          {MODALS.map((m) => (
            <button key={m.name} type="button" onClick={() => ui.open(m.name, m.props)} className="card group flex items-start gap-3 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-raise">
              <IconTile icon={m.icon} tone={m.tone} size={42} />
              <span className="min-w-0">
                <span className="block text-[11px] font-bold text-subtle">#{String(m.n).padStart(2, "0")}</span>
                <span className="block text-[13.5px] font-bold group-hover:text-cyan">{m.title}</span>
                <span className="block text-[12px] text-muted">{m.desc}</span>
              </span>
            </button>
          ))}
        </div>
        <h2 className="mt-8 mb-3 text-[13px] font-bold tracking-wide text-navy-500 uppercase">Ecrane</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SCREENS.map((s) => (
            <Link key={s.href} href={s.href} prefetch={s.href === "/" ? false : undefined} className="card flex items-center gap-3 p-4 transition hover:shadow-raise">
              <IconTile icon={s.icon} tone="navy" size={38} />
              <span className="text-[13.5px] font-semibold">{s.title}</span>
            </Link>
          ))}
        </div>
      </PageContainer>
    </>
  );
}
