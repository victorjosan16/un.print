"use client";

import clsx from "clsx";
import {
  Archive,
  CheckCircle2,
  FilePlus2,
  Settings2,
  Truck,
  ChevronLeft,
  ChevronRight,
  Download,
  FileDown,
  Filter,
  ListChecks,
  Lock,
  Plus,
  Printer,
  RefreshCcw,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ORDERS, ORDER_COUNTS, SERVICE_CATEGORIES, USERS, orderTotal, userById } from "@/lib/data";
import { amount, mdl } from "@/lib/format";
import { ORDER_STATUS, type OrderStatus } from "@/lib/status";
import { Avatar, EmptyState, PriorityBadge, ServiceIcon, StatusBadge } from "@/components/ui/primitives";
import { useUI } from "@/components/ui/ui-context";
import { PageContainer, PageHeader, SubNav, setTabParam } from "@/components/shell/Page";
import { Deadline, OrderActions, OrderCard, itemsSummary, kindOf } from "./shared";

type Tab = "toate" | OrderStatus;

export function OrdersView({ initialTab }: { initialTab?: string }) {
  const ui = useUI();
  const [tab, setTab] = useState<Tab>((["noua", "in_lucru", "finalizata", "livrata", "inchisa"].includes(initialTab ?? "") ? initialTab : "toate") as Tab);
  const [q, setQ] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [owner, setOwner] = useState("all");
  const [priority, setPriority] = useState("all");
  const [selected, setSelected] = useState<string[]>([]);

  const list = useMemo(() => {
    const t = q.trim().toLowerCase();
    return ORDERS.filter(
      (o) =>
        (tab === "toate" || o.status === tab) &&
        (owner === "all" || o.owner === owner) &&
        (priority === "all" || o.priority === priority) &&
        (!t || `${o.nr} ${o.client} ${o.phone} ${o.items.map((i) => i.label).join(" ")}`.toLowerCase().includes(t)),
    );
  }, [tab, q, owner, priority]);

  const change = (t: Tab) => {
    setTab(t);
    setSelected([]);
    setTabParam(t);
  };
  const allChecked = list.length > 0 && list.every((o) => selected.includes(o.id));
  const sum = list.reduce((s, o) => s + orderTotal(o), 0);
  const activeFilters = (owner !== "all" ? 1 : 0) + (priority !== "all" ? 1 : 0);

  const tabs: { value: Tab; label: string; count: number }[] = [
    { value: "toate", label: "Toate", count: Object.values(ORDER_COUNTS).reduce((a, b) => a + b, 0) },
    { value: "noua", label: "Noi", count: ORDER_COUNTS.noua },
    { value: "in_lucru", label: "În lucru", count: ORDER_COUNTS.in_lucru },
    { value: "finalizata", label: "Finalizate", count: ORDER_COUNTS.finalizata },
    { value: "livrata", label: "Livrate", count: ORDER_COUNTS.livrata },
    { value: "inchisa", label: "Închise / Arhivă", count: ORDER_COUNTS.inchisa },
  ];

  return (
    <>
      <SubNav
        section="Comenzi"
        icon={ShoppingBag}
        tabs={[
          { value: "lista", label: "Listă comenzi", href: "/comenzi" },
          { value: "noua", label: "Comandă nouă", href: "/comenzi/noua" },
          { value: "detaliu", label: "#00128", href: "/comenzi/00128" },
        ]}
        value="lista"
        right={<span className="text-[12px] text-muted">Actualizat acum 1 min</span>}
      />
      <PageContainer>
        <PageHeader
          title="Comenzi"
          sub="Gestionează comenzile de la preluare până la livrare și închidere."
          actions={
            <>
              <button className="btn btn-secondary" onClick={() => ui.toast("comenzi-decembrie-2026.xlsx descărcat")}>
                <Download className="h-4 w-4" /> Export
              </button>
              <Link href="/comenzi/noua" className="btn btn-primary">
                <Plus className="h-4 w-4" strokeWidth={2.6} /> Comandă nouă
              </Link>
            </>
          }
        />

        <div className="mb-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {([
            ["noua", "Comenzi noi", FilePlus2, "bg-sky-500"],
            ["in_lucru", "În lucru", Settings2, "bg-amber-500"],
            ["finalizata", "Finalizate", CheckCircle2, "bg-emerald-500"],
            ["livrata", "Livrate / Închise", Truck, "bg-violet-600"],
          ] as const).map(([k, label, Icon, bg]) => (
            <button key={k} type="button" onClick={() => change(k)} className={clsx("card flex items-center gap-3.5 p-4 text-left transition hover:-translate-y-0.5 hover:shadow-raise", tab === k && "ring-2 ring-navy-900")}>
              <span className={clsx("flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-[0_6px_14px_-6px_rgb(0_0_0/0.4)]", bg)}>
                <Icon className="h-5 w-5" strokeWidth={2.2} />
              </span>
              <span>
                <span className="block text-[12.5px] font-semibold text-muted">{label}</span>
                <span className="block text-[24px] leading-tight font-extrabold num">{k === "livrata" ? ORDER_COUNTS.livrata + ORDER_COUNTS.inchisa : ORDER_COUNTS[k]}</span>
              </span>
            </button>
          ))}
        </div>

        <div className="card overflow-hidden">
          {/* status tabs */}
          <div className="border-b border-line px-3 sm:px-4">
            <div className="scroll-x -mb-px flex gap-1">
              {tabs.map((t) => {
                const active = tab === t.value;
                const dot = t.value !== "toate" ? ORDER_STATUS[t.value].dot : "bg-navy-900";
                return (
                  <button key={t.value} type="button" onClick={() => change(t.value)} className={clsx("relative inline-flex h-12 shrink-0 items-center gap-2 px-3 text-[13.5px] font-semibold transition", active ? "text-ink" : "text-muted hover:text-ink")}>
                    <span className={clsx("h-2 w-2 rounded-full", dot)} />
                    {t.label}
                    <span className={clsx("rounded-full px-1.5 py-0.5 text-[11px] leading-none font-bold num", active ? "bg-navy-900 text-white" : "bg-navy-100 text-navy-600")}>{t.count.toLocaleString("ro-RO")}</span>
                    <span className={clsx("absolute inset-x-2 bottom-0 h-[3px] rounded-t-full", active ? "bg-sun-400" : "bg-transparent")} />
                  </button>
                );
              })}
            </div>
          </div>

          {/* toolbar */}
          <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
            <div className="relative flex-1 sm:max-w-md">
              <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle" />
              <input className="input pl-10" placeholder="Caută după nr. comandă, client, telefon sau produs…" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <div className="flex gap-2">
              <select className="input w-auto" defaultValue="luna">
                <option value="luna">Luna aceasta</option>
                <option>Ultimele 7 zile</option>
                <option>Ultimele 30 de zile</option>
                <option>Anul curent</option>
              </select>
              <button type="button" onClick={() => setShowFilters((v) => !v)} className={clsx("btn btn-secondary", showFilters && "border-navy-900 bg-navy-50")}>
                <SlidersHorizontal className="h-4 w-4" /> Filtre
                {activeFilters > 0 && <span className="rounded-full bg-sun-400 px-1.5 text-[11px] font-bold text-navy-950">{activeFilters}</span>}
              </button>
            </div>
            <p className="text-[12.5px] text-muted sm:ml-auto">
              <b className="text-ink">{list.length}</b> comenzi · <b className="text-ink num">{mdl(sum)}</b>
            </p>
          </div>

          {showFilters && (
            <div className="grid animate-fade-in gap-3 border-t border-line bg-navy-50/50 p-4 sm:grid-cols-2 lg:grid-cols-5">
              <label>
                <span className="label">Responsabil</span>
                <select className="input" value={owner} onChange={(e) => setOwner(e.target.value)}>
                  <option value="all">Toți</option>
                  {USERS.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
                </select>
              </label>
              <label>
                <span className="label">Prioritate</span>
                <select className="input" value={priority} onChange={(e) => setPriority(e.target.value)}>
                  <option value="all">Toate</option>
                  <option value="normala">Normală</option>
                  <option value="urgenta">Urgentă</option>
                  <option value="express">Express</option>
                </select>
              </label>
              <label>
                <span className="label">Categorie serviciu</span>
                <select className="input">
                  <option>Toate</option>
                  {SERVICE_CATEGORIES.map((c) => <option key={c.id}>{c.name}</option>)}
                </select>
              </label>
              <label>
                <span className="label">Valoare (MDL)</span>
                <div className="flex gap-2">
                  <input className="input" placeholder="Min" inputMode="numeric" />
                  <input className="input" placeholder="Max" inputMode="numeric" />
                </div>
              </label>
              <div className="flex items-end gap-2">
                <button className="btn btn-ghost flex-1" onClick={() => { setOwner("all"); setPriority("all"); }}>
                  <X className="h-4 w-4" /> Resetează
                </button>
                <button className="btn btn-dark flex-1" onClick={() => setShowFilters(false)}>
                  <Filter className="h-4 w-4" /> Aplică
                </button>
              </div>
            </div>
          )}

          {selected.length > 0 && (
            <div className="flex animate-fade-in flex-wrap items-center gap-2 border-t border-line bg-navy-950 px-4 py-2.5 text-white">
              <ListChecks className="h-4 w-4 text-sun-400" />
              <span className="text-[13px] font-semibold">{selected.length} selectate</span>
              <span className="mx-2 h-4 w-px bg-white/20" />
              <button className="btn btn-sm text-white/85 hover:bg-white/10" onClick={() => ui.open("confirmStatus", { nr: `${selected.length} comenzi`, from: "in_lucru", to: "finalizata" })}><RefreshCcw className="h-4 w-4" /> Schimbă status</button>
              <button className="btn btn-sm text-white/85 hover:bg-white/10" onClick={() => ui.toast("Fișe trimise la imprimantă", { tone: "info" })}><Printer className="h-4 w-4" /> Print</button>
              <button className="btn btn-sm text-white/85 hover:bg-white/10" onClick={() => ui.toast("Export PDF generat")}><FileDown className="h-4 w-4" /> PDF</button>
              <button className="btn btn-sm text-white/85 hover:bg-white/10" onClick={() => ui.open("closeOrder", { nr: `${selected.length} comenzi` })}><Lock className="h-4 w-4" /> Închide</button>
              <button className="btn btn-sm text-rose-300 hover:bg-white/10" onClick={() => ui.open("confirmDelete", { entity: "comenzile", name: `(${selected.length})` })}><Trash2 className="h-4 w-4" /> Șterge</button>
              <button className="btn btn-sm ml-auto text-white/60 hover:bg-white/10" onClick={() => setSelected([])}>Anulează</button>
            </div>
          )}

          {/* table */}
          {list.length === 0 ? (
            <div className="border-t border-line">
              <EmptyState icon={Archive} title="Nicio comandă găsită" text="Schimbă filtrele sau caută după alt termen. Poți crea oricând o comandă nouă." action={<Link href="/comenzi/noua" className="btn btn-primary"><Plus className="h-4 w-4" /> Comandă nouă</Link>} />
            </div>
          ) : (
            <>
              <div className="hidden overflow-x-auto border-t border-line md:block">
                <table className="tbl min-w-[1080px]">
                  <thead>
                    <tr>
                      <th className="w-10 !pr-0">
                        <input type="checkbox" className="h-4 w-4 accent-navy-900" checked={allChecked} onChange={(e) => setSelected(e.target.checked ? list.map((o) => o.id) : [])} aria-label="Selectează toate" />
                      </th>
                      <th>Nr. comandă</th>
                      <th>Data</th>
                      <th>Client</th>
                      <th>Produse / servicii</th>
                      <th className="text-right">Valoare</th>
                      <th>Termen</th>
                      <th>Status</th>
                      <th>Resp.</th>
                      <th className="text-right">Acțiuni</th>
                    </tr>
                  </thead>
                  <tbody>
                    {list.map((o) => {
                      const s = itemsSummary(o);
                      const u = userById(o.owner);
                      const checked = selected.includes(o.id);
                      return (
                        <tr key={o.id} className={clsx(checked && "!bg-sun-50/70")}>
                          <td className="!pr-0">
                            <input type="checkbox" className="h-4 w-4 accent-navy-900" checked={checked} onChange={(e) => setSelected((sel) => (e.target.checked ? [...sel, o.id] : sel.filter((x) => x !== o.id)))} aria-label={`Selectează ${o.nr}`} />
                          </td>
                          <td>
                            <Link href={`/comenzi/${o.id}`} className="font-bold text-cyan hover:underline">{o.nr}</Link>
                            {o.priority !== "normala" && <div className="mt-1"><PriorityBadge priority={o.priority} /></div>}
                          </td>
                          <td className="whitespace-nowrap text-muted">{o.date}</td>
                          <td>
                            <p className="max-w-[200px] truncate font-semibold">{o.client}</p>
                            <p className="text-[12px] text-muted">{o.phone}</p>
                          </td>
                          <td>
                            <span className="flex items-center gap-2.5">
                              <ServiceIcon kind={kindOf(o)} size={30} />
                              <span className="max-w-[240px] truncate">{s.text}</span>
                              {s.more > 0 && <span className="badge bg-navy-50 text-navy-600">+{s.more}</span>}
                            </span>
                          </td>
                          <td className="text-right font-bold whitespace-nowrap num">{amount(orderTotal(o))} MDL</td>
                          <td><Deadline o={o} /></td>
                          <td><StatusBadge status={o.status} /></td>
                          <td><Avatar name={u.name} color={u.color} size={28} /></td>
                          <td><OrderActions o={o} /></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="divide-y divide-line border-t border-line md:hidden">
                {list.map((o) => <OrderCard key={o.id} o={o} />)}
              </div>
            </>
          )}

          {/* pagination */}
          <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-[12.5px] text-muted">
            <span>Afișare 1–{list.length} din {tab === "toate" ? "372" : tabs.find((t) => t.value === tab)!.count.toLocaleString("ro-RO")}</span>
            <div className="flex items-center gap-1">
              <button className="btn btn-ghost btn-icon h-8 w-8" aria-label="Pagina anterioară" disabled><ChevronLeft className="h-4 w-4" /></button>
              {[1, 2, 3].map((p) => (
                <button key={p} className={clsx("h-8 min-w-8 rounded-lg px-2 text-[12.5px] font-semibold", p === 1 ? "bg-navy-900 text-white" : "hover:bg-navy-50")}>{p}</button>
              ))}
              <span className="px-1">…</span>
              <button className="h-8 min-w-8 rounded-lg px-2 text-[12.5px] font-semibold hover:bg-navy-50">38</button>
              <button className="btn btn-ghost btn-icon h-8 w-8" aria-label="Pagina următoare"><ChevronRight className="h-4 w-4" /></button>
            </div>
          </div>
        </div>
      </PageContainer>
    </>
  );
}
