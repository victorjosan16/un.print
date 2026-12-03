"use client";

import clsx from "clsx";
import {
  AlertTriangle,
  ArrowDown,
  ArrowLeftRight,
  ArrowRight,
  ArrowUp,
  Bell,
  Box,
  ClipboardCheck,
  Clock,
  CopyMinus,
  Download,
  FileSpreadsheet,
  MoreHorizontal,
  PackageCheck,
  Pencil,
  Plus,
  Search,
  ShoppingCart,
  Trash2,
  Truck,
  Upload,
  Warehouse,
  XCircle,
  Wallet,
} from "lucide-react";
import { useMemo, useState } from "react";
import { KPI, MATERIALS, MATERIAL_CATEGORIES, STOCK_MOVES, SUPPLIES, materialById, stockStatus, userById } from "@/lib/data";
import { amount, mdl, n2 } from "@/lib/format";
import { Dropdown } from "@/components/ui/Dropdown";
import { KpiCard } from "@/components/ui/KpiCard";
import { Avatar, Badge, Card, CardHeader, IconTile, Progress, StockBadge } from "@/components/ui/primitives";
import { useUI } from "@/components/ui/ui-context";
import { PageContainer, PageHeader, SubNav, setTabParam } from "@/components/shell/Page";

type Tab = "materiale" | "intrari" | "consumuri" | "miscari" | "inventariere";
const MOVE = {
  intrare: { label: "Intrare (aprovizionare)", icon: ArrowUp, cls: "bg-emerald-50 text-emerald-600", qty: "text-emerald-700" },
  consum: { label: "Consum", icon: ArrowDown, cls: "bg-rose-50 text-rose-600", qty: "text-rose-600" },
  ajustare: { label: "Ajustare inventar", icon: ArrowLeftRight, cls: "bg-amber-50 text-amber-600", qty: "text-amber-700" },
  retur: { label: "Retur", icon: ArrowUp, cls: "bg-sky-50 text-sky-600", qty: "text-sky-700" },
};

export function WarehouseView({ initialTab }: { initialTab?: string }) {
  const ui = useUI();
  const [tab, setTab] = useState<Tab>((["intrari", "consumuri", "miscari", "inventariere"].includes(initialTab ?? "") ? initialTab : "materiale") as Tab);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Toate");
  const [onlyAlerts, setOnlyAlerts] = useState(false);
  const change = (t: Tab) => { setTab(t); setTabParam(t); };

  const list = useMemo(
    () => MATERIALS.filter((m) => (cat === "Toate" || m.category === cat) && (!onlyAlerts || stockStatus(m) !== "ok") && (!q || `${m.name} ${m.code} ${m.category}`.toLowerCase().includes(q.toLowerCase()))),
    [q, cat, onlyAlerts],
  );
  const alerts = MATERIALS.filter((m) => stockStatus(m) !== "ok");
  const low = MATERIALS.filter((m) => ["scazut", "aproape"].includes(stockStatus(m))).length;
  const out = MATERIALS.filter((m) => stockStatus(m) === "epuizat").length;

  return (
    <>
      <SubNav
        section="Depozit"
        icon={Warehouse}
        value={tab}
        onChange={change}
        tabs={[
          { value: "materiale", label: "Materiale", icon: Box, count: 56 },
          { value: "intrari", label: "Intrări (Aprovizionări)", icon: Truck },
          { value: "consumuri", label: "Consumuri", icon: CopyMinus },
          { value: "miscari", label: "Mișcări stoc", icon: ArrowLeftRight },
          { value: "inventariere", label: "Inventariere", icon: ClipboardCheck },
        ]}
      />
      <PageContainer>
        <PageHeader
          title="Depozit"
          sub="Gestionarea stocurilor, materialelor și aprovizionărilor."
          actions={
            <>
              <button className="btn btn-secondary" onClick={() => ui.toast("Import Excel", { tone: "info", text: "Alege fișierul .xlsx cu materialele." })}><Upload className="h-4 w-4" /> Import Excel</button>
              <button className="btn btn-secondary" onClick={() => ui.toast("depozit-materiale.xlsx descărcat")}><FileSpreadsheet className="h-4 w-4" /> Export Excel</button>
              <button className="btn btn-dark" onClick={() => ui.open("stockIn")}><Truck className="h-4 w-4" /> Intrare marfă</button>
              <button className="btn btn-primary" onClick={() => ui.open("material")}><Plus className="h-4 w-4" strokeWidth={2.6} /> Adaugă material</button>
            </>
          }
        />

        <div className="mb-5 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-5">
          <KpiCard icon={Wallet} tone="violet" label="Valoarea totală a stocului" value={amount(KPI.stock.value)} unit="MDL" delta={KPI.stock.delta} className="col-span-2 lg:col-span-1" />
          <KpiCard icon={Box} tone="green" label="Articole în stoc" value="56" unit="" foot={<span className="text-[12px] font-semibold text-emerald-700">52 active</span>} />
          <KpiCard icon={AlertTriangle} tone="yellow" label="Stoc redus" value={String(low)} unit="" foot={<button className="text-left text-[12px] font-semibold text-cyan" onClick={() => { change("materiale"); setOnlyAlerts(true); }}>Vezi articolele</button>} />
          <KpiCard icon={XCircle} tone="red" label="Epuizate" value={String(out)} unit="" foot={<button className="text-left text-[12px] font-semibold text-cyan" onClick={() => { change("materiale"); setOnlyAlerts(true); }}>Vezi articolele</button>} />
          <KpiCard icon={ShoppingCart} tone="sky" label="Aprovizionări luna aceasta" value={String(SUPPLIES.filter((s) => s.date.includes("dec")).length)} unit="" foot={<span className="text-[12px] text-muted">{mdl(5260)}</span>} />
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0">
            {tab === "materiale" && (
              <div className="card overflow-hidden">
                {alerts.length > 0 && !onlyAlerts && (
                  <div className="flex flex-wrap items-center gap-3 border-b border-amber-200 bg-amber-50 px-4 py-3 text-[13px] text-amber-900">
                    <AlertTriangle className="h-4 w-4 shrink-0" />
                    <span className="flex-1"><b>{alerts.length} materiale</b> sunt sub pragul minim. Planifică o aprovizionare pentru a nu bloca producția.</span>
                    <button className="btn btn-sm bg-amber-500 text-white hover:bg-amber-600" onClick={() => setOnlyAlerts(true)}>Afișează</button>
                  </div>
                )}
                <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
                  <div className="relative flex-1">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle" />
                    <input className="input pl-10" placeholder="Caută material (denumire, cod, categorie)…" value={q} onChange={(e) => setQ(e.target.value)} />
                  </div>
                  <select className="input lg:w-48" value={cat} onChange={(e) => setCat(e.target.value)}>
                    <option>Toate</option>
                    {MATERIAL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                  </select>
                  <button className={clsx("chip h-10 rounded-xl", onlyAlerts && "chip-active")} onClick={() => setOnlyAlerts((v) => !v)}>
                    <AlertTriangle className="h-4 w-4" /> Doar alerte
                  </button>
                </div>
                <div className="hidden overflow-x-auto border-t border-line md:block">
                  <table className="tbl min-w-[920px]">
                    <thead>
                      <tr><th>Cod</th><th>Material</th><th>Categorie</th><th className="text-right">Stoc</th><th>UM</th><th className="text-right">Preț achiziție</th><th className="text-right">Valoare stoc</th><th>Status</th><th className="text-right">Acțiuni</th></tr>
                    </thead>
                    <tbody>
                      {list.map((m) => {
                        const st = stockStatus(m);
                        return (
                          <tr key={m.id}>
                            <td className="text-[12px] font-semibold text-muted">{m.code}</td>
                            <td>
                              <button className="text-left" onClick={() => ui.open("material", { material: m })}>
                                <span className="block font-semibold hover:text-cyan">{m.name}</span>
                                <span className="block text-[11.5px] text-muted">{m.location} · {m.supplier}</span>
                              </button>
                            </td>
                            <td><span className="badge bg-navy-50 text-navy-600 ring-1 ring-inset ring-navy-100">{m.category}</span></td>
                            <td className="text-right">
                              <span className={clsx("font-bold num", st === "ok" ? "text-ink" : st === "aproape" ? "text-amber-600" : "text-rose-600")}>{n2(m.stock)}</span>
                              <span className="block text-[11px] text-subtle num">min. {n2(m.min)}</span>
                            </td>
                            <td className="text-muted">{m.unit}</td>
                            <td className="text-right whitespace-nowrap num">{amount(m.price)} MDL</td>
                            <td className="text-right font-semibold whitespace-nowrap num">{amount(m.stock * m.price)} MDL</td>
                            <td><StockBadge status={st} /></td>
                            <td>
                              <div className="flex justify-end">
                                <button className="btn btn-ghost btn-icon h-8 w-8" onClick={() => ui.open("material", { material: m })} aria-label="Editează"><Pencil className="h-4 w-4" /></button>
                                <Dropdown
                                  width={210}
                                  trigger={({ toggle }) => <button className="btn btn-ghost btn-icon h-8 w-8" onClick={toggle} aria-label="Acțiuni"><MoreHorizontal className="h-4 w-4" /></button>}
                                  items={[
                                    { label: "Intrare marfă", icon: Truck, onClick: () => ui.open("stockIn") },
                                    { label: "Ajustare stoc", icon: ArrowLeftRight, onClick: () => change("inventariere") },
                                    { label: "Istoric mișcări", icon: Clock, onClick: () => change("miscari") },
                                    { divider: true },
                                    { label: "Șterge", icon: Trash2, danger: true, onClick: () => ui.open("confirmDelete", { entity: "materialul", name: m.name }) },
                                  ]}
                                />
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <ul className="divide-y divide-line border-t border-line md:hidden">
                  {list.map((m) => {
                    const st = stockStatus(m);
                    return (
                      <li key={m.id}>
                        <button className="flex w-full items-center gap-3 px-4 py-3 text-left" onClick={() => ui.open("material", { material: m })}>
                          <IconTile icon={Box} tone={st === "ok" ? "navy" : st === "aproape" ? "orange" : "red"} size={40} />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[14px] font-semibold">{m.name}</p>
                            <p className="text-[12px] text-muted num">{m.code} · {amount(m.price)} MDL/{m.unit}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-[14px] font-bold num">{n2(m.stock)} <span className="text-[11px] font-medium text-muted">{m.unit}</span></p>
                            <StockBadge status={st} />
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
                <div className="flex items-center justify-between border-t border-line px-4 py-3 text-[12.5px] text-muted">
                  <span>Afișează {list.length} din 56 articole</span>
                  <div className="flex gap-1">{[1, 2, 3, 4].map((p) => <button key={p} className={clsx("h-8 min-w-8 rounded-lg px-2 font-semibold", p === 1 ? "bg-sun-400 text-navy-950" : "hover:bg-navy-50")}>{p}</button>)}</div>
                </div>
              </div>
            )}

            {tab === "intrari" && (
              <div className="card overflow-hidden">
                <div className="flex items-center justify-between p-5">
                  <div>
                    <h3 className="card-title">Intrări (aprovizionări)</h3>
                    <p className="card-sub">Recepții de marfă pe bază de factură</p>
                  </div>
                  <button className="btn btn-primary" onClick={() => ui.open("stockIn")}><Plus className="h-4 w-4" /> Intrare marfă</button>
                </div>
                <div className="overflow-x-auto border-t border-line">
                  <table className="tbl min-w-[760px]">
                    <thead><tr><th>Document</th><th>Data</th><th>Furnizor</th><th>Factură</th><th className="text-right">Articole</th><th className="text-right">Valoare</th><th>Status</th><th /></tr></thead>
                    <tbody>
                      {SUPPLIES.map((s) => (
                        <tr key={s.id}>
                          <td className="font-bold text-cyan">{s.nr}</td>
                          <td className="text-muted">{s.date}</td>
                          <td className="font-semibold">{s.supplier}</td>
                          <td className="text-muted">{s.invoice}</td>
                          <td className="text-right num">{s.items}</td>
                          <td className="text-right font-semibold num">{mdl(s.value)}</td>
                          <td>{s.status === "receptionata" ? <Badge tone="green">Recepționată</Badge> : s.status === "partiala" ? <Badge tone="amber">Parțială</Badge> : <Badge tone="sky">În așteptare</Badge>}</td>
                          <td className="text-right"><button className="btn btn-ghost btn-sm" onClick={() => ui.open("stockIn")}>{s.status === "asteptare" ? "Recepționează" : "Detalii"}</button></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "consumuri" && (
              <div className="card overflow-hidden">
                <div className="p-5">
                  <h3 className="card-title">Consumuri pe comenzi</h3>
                  <p className="card-sub">Materiale descărcate din stoc la producție</p>
                </div>
                <div className="overflow-x-auto border-t border-line">
                  <table className="tbl min-w-[720px]">
                    <thead><tr><th>Data</th><th>Comandă / motiv</th><th>Material</th><th className="text-right">Cantitate</th><th className="text-right">Cost</th><th>Operator</th></tr></thead>
                    <tbody>
                      {STOCK_MOVES.filter((m) => m.type === "consum").map((mv) => {
                        const m = materialById(mv.materialId)!;
                        const u = userById(mv.user);
                        return (
                          <tr key={mv.id}>
                            <td className="whitespace-nowrap text-muted">{mv.date}</td>
                            <td className="font-semibold">{mv.ref}</td>
                            <td>{m.name}</td>
                            <td className="text-right font-semibold text-rose-600 num">{n2(mv.qty)} {m.unit}</td>
                            <td className="text-right num">{mdl(Math.abs(mv.qty) * m.price)}</td>
                            <td><span className="flex items-center gap-2"><Avatar name={u.name} color={u.color} size={24} />{u.name}</span></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tab === "miscari" && (
              <Card>
                <CardHeader icon={ArrowLeftRight} title="Mișcări stoc" sub="Jurnalul complet: intrări, consumuri, ajustări și retururi" action={<button className="btn btn-secondary btn-sm" onClick={() => ui.toast("miscari-stoc.xlsx descărcat")}><Download className="h-4 w-4" /> Export</button>} />
                <ul className="divide-y divide-line">
                  {STOCK_MOVES.map((mv) => <MoveRow key={mv.id} mv={mv} detailed />)}
                </ul>
              </Card>
            )}

            {tab === "inventariere" && <Inventory />}
          </div>

          {/* side column */}
          <div className="space-y-5">
            <Card>
              <CardHeader icon={Bell} title="Alerte stoc" action={<button className="btn btn-ghost btn-sm text-cyan" onClick={() => { change("materiale"); setOnlyAlerts(true); }}>Vezi toate <ArrowRight className="h-3.5 w-3.5" /></button>} />
              <ul className="space-y-1">
                {alerts.map((m) => (
                  <li key={m.id}>
                    <button className="flex w-full items-center gap-3 rounded-xl px-1 py-2 text-left hover:bg-navy-50/60" onClick={() => ui.open("material", { material: m })}>
                      <IconTile icon={Box} tone={stockStatus(m) === "aproape" ? "orange" : "red"} size={36} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold">{m.name}</p>
                        <p className="text-[11.5px] text-muted num"><span className="font-semibold text-rose-600">{n2(m.stock)} {m.unit}</span> (min. {n2(m.min)})</p>
                      </div>
                      <StockBadge status={stockStatus(m)} />
                    </button>
                  </li>
                ))}
              </ul>
              <button className="btn btn-secondary mt-3 w-full" onClick={() => ui.open("stockIn")}><Truck className="h-4 w-4" /> Aprovizionează</button>
            </Card>
            <Card>
              <CardHeader icon={Clock} title="Ultimele mișcări de stoc" action={<button className="btn btn-ghost btn-sm text-cyan" onClick={() => change("miscari")}>Vezi toate <ArrowRight className="h-3.5 w-3.5" /></button>} />
              <ul className="divide-y divide-line">
                {STOCK_MOVES.slice(0, 5).map((mv) => <MoveRow key={mv.id} mv={mv} />)}
              </ul>
            </Card>
          </div>
        </div>
      </PageContainer>
    </>
  );
}

function MoveRow({ mv, detailed }: { mv: (typeof STOCK_MOVES)[number]; detailed?: boolean }) {
  const m = materialById(mv.materialId)!;
  const t = MOVE[mv.type];
  const Icon = t.icon;
  return (
    <li className="flex items-start gap-3 py-3">
      <span className={clsx("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", t.cls)}><Icon className="h-4 w-4" strokeWidth={2.4} /></span>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold">{mv.type === "consum" ? `Consum (${mv.ref.replace("Comanda ", "comanda ")})` : t.label}</p>
        <p className="truncate text-[12px] text-muted">{m.name}{detailed && ` · ${mv.ref} · ${userById(mv.user).name}`}</p>
      </div>
      <div className="shrink-0 text-right">
        <p className={clsx("text-[13px] font-bold num", t.qty)}>{mv.qty > 0 ? "+" : ""}{n2(mv.qty)} {m.unit}</p>
        <p className="text-[11px] text-subtle">{mv.date}</p>
      </div>
    </li>
  );
}

function Inventory() {
  const ui = useUI();
  const [counted, setCounted] = useState<Record<string, string>>({ m1: "100", m2: "8", m3: "196", m4: "100", m5: "2.5", m6: "4" });
  const rows = MATERIALS.slice(0, 10);
  const done = rows.filter((m) => counted[m.id] !== undefined && counted[m.id] !== "").length;
  const diffVal = rows.reduce((s, m) => {
    const c = counted[m.id];
    if (c === undefined || c === "") return s;
    return s + ((Number(c.replace(",", ".")) || 0) - m.stock) * m.price;
  }, 0);
  return (
    <div className="space-y-5">
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <IconTile icon={ClipboardCheck} tone="violet" size={48} />
          <div className="flex-1">
            <p className="text-[15px] font-bold">Inventar decembrie 2026 · INV-012</p>
            <p className="text-[12.5px] text-muted">Început 03 dec., 08:30 de Radu Ciobanu · {done} din {rows.length} articole numărate</p>
            <Progress value={(done / rows.length) * 100} tone="violet" className="mt-2.5 max-w-md" />
          </div>
          <div className="text-right">
            <p className="text-[12px] text-muted">Diferență valorică</p>
            <p className={clsx("text-[20px] font-extrabold num", diffVal < 0 ? "text-rose-600" : "text-emerald-700")}>{diffVal > 0 ? "+" : ""}{mdl(diffVal)}</p>
          </div>
        </div>
      </Card>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="tbl min-w-[720px]">
            <thead><tr><th>Material</th><th className="text-right">Stoc scriptic</th><th className="text-right">Stoc faptic</th><th className="text-right">Diferență</th><th className="text-right">Valoare dif.</th></tr></thead>
            <tbody>
              {rows.map((m) => {
                const c = counted[m.id];
                const has = c !== undefined && c !== "";
                const diff = has ? (Number(c.replace(",", ".")) || 0) - m.stock : 0;
                return (
                  <tr key={m.id}>
                    <td><p className="font-semibold">{m.name}</p><p className="text-[11.5px] text-muted">{m.code} · {m.location}</p></td>
                    <td className="text-right num">{n2(m.stock)} {m.unit}</td>
                    <td className="text-right"><input className="input input-sm ml-auto w-24 text-right num" placeholder="—" value={c ?? ""} onChange={(e) => setCounted((x) => ({ ...x, [m.id]: e.target.value }))} inputMode="decimal" /></td>
                    <td className={clsx("text-right font-semibold num", !has ? "text-subtle" : diff < 0 ? "text-rose-600" : diff > 0 ? "text-emerald-700" : "text-muted")}>{has ? `${diff > 0 ? "+" : ""}${n2(diff)}` : "—"}</td>
                    <td className="text-right num">{has && diff !== 0 ? mdl(diff * m.price) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="flex flex-col-reverse gap-2 border-t border-line bg-navy-50/50 px-4 py-3 sm:flex-row sm:justify-end">
          <button className="btn btn-secondary" onClick={() => ui.toast("Inventar salvat ca ciornă", { tone: "info" })}>Salvează progresul</button>
          <button className="btn btn-primary" onClick={() => ui.toast("Inventar finalizat", { text: "Stocurile au fost ajustate automat." })}><PackageCheck className="h-4 w-4" /> Finalizează inventarul</button>
        </div>
      </div>
    </div>
  );
}
