"use client";

import clsx from "clsx";
import { CalendarDays, ChartColumn, CheckCircle2, Download, FilePlus2, Layers, Percent, PieChart, Settings2, ShoppingCart, TrendingUp, Archive, Wallet } from "lucide-react";
import { useState } from "react";
import { EXPENSE_STRUCTURE, GENERAL_EXPENSES, SALES_12M, SERVICES } from "@/lib/data";
import { amount, mdl, n0 } from "@/lib/format";
import { Donut } from "@/components/charts/Donut";
import { ChartLegend, SalesChart } from "@/components/charts/SalesChart";
import { Card, CardHeader, Delta, IconTile, ServiceIcon, type Tone } from "@/components/ui/primitives";
import { useUI } from "@/components/ui/ui-context";
import { PageContainer, PageHeader, SubNav, setTabParam } from "@/components/shell/Page";

type Type = "general" | "vanzari" | "cheltuieli" | "servicii" | "comenzi";

const ORDER_PERF = [
  { label: "Finalizate", icon: CheckCircle2, tone: "bg-emerald-50 text-emerald-700", n: 18, value: 27300, cost: 14112 },
  { label: "În lucru", icon: Settings2, tone: "bg-amber-50 text-amber-700", n: 24, value: 12600, cost: 7050 },
  { label: "Noi", icon: FilePlus2, tone: "bg-sky-50 text-sky-700", n: 12, value: 4800, cost: 2880 },
  { label: "Închise (arhivă)", icon: Archive, tone: "bg-violet-50 text-violet-700", n: 318, value: 312400, cost: 190500 },
];

export function ReportsView({ initialTab }: { initialTab?: string }) {
  const ui = useUI();
  const [type, setType] = useState<Type>((["vanzari", "cheltuieli", "servicii", "comenzi"].includes(initialTab ?? "") ? initialTab : "general") as Type);
  const [period, setPeriod] = useState("6");
  const [compare, setCompare] = useState("luna");
  const change = (t: Type) => { setType(t); setTabParam(t); };
  const show = (...t: Type[]) => type === "general" || t.includes(type);

  const data = SALES_12M.slice(-Number(period)).map((d) => ({ label: d.label, sales: d.sales, profit: d.profit }));
  const expTotal = EXPENSE_STRUCTURE.reduce((s, e) => s + e.value, 0);
  const services = [...SERVICES].sort((a, b) => b.revenue - a.revenue).slice(0, 8);
  const cmpLabel = compare === "luna" ? "vs. luna precedentă" : "vs. aceeași lună 2025";

  return (
    <>
      <SubNav
        section="Rapoarte"
        icon={ChartColumn}
        value={type}
        onChange={change}
        tabs={[
          { value: "general", label: "General" },
          { value: "vanzari", label: "Vânzări & profit" },
          { value: "cheltuieli", label: "Cheltuieli" },
          { value: "servicii", label: "Servicii" },
          { value: "comenzi", label: "Comenzi" },
        ]}
      />
      <PageContainer>
        <PageHeader
          title="Rapoarte"
          sub="Analiză și performanță – vânzări, costuri, profit și eficiență."
          actions={<button className="btn btn-primary" onClick={() => ui.open("exportReport")}><Download className="h-4 w-4" /> Export raport</button>}
        />

        {/* filters */}
        <div className="card mb-5 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_auto] lg:items-end">
          <label>
            <span className="label">Perioadă</span>
            <div className="relative">
              <CalendarDays className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle" />
              <select className="input pl-10" value={period} onChange={(e) => setPeriod(e.target.value)}>
                <option value="1">01.12.2026 – 31.12.2026</option>
                <option value="6">01.07.2026 – 31.12.2026 (6 luni)</option>
                <option value="12">01.01.2026 – 31.12.2026 (anul curent)</option>
              </select>
            </div>
          </label>
          <label>
            <span className="label">Compară cu</span>
            <select className="input" value={compare} onChange={(e) => setCompare(e.target.value)}>
              <option value="luna">Luna precedentă</option>
              <option value="an">Aceeași perioadă, anul trecut</option>
            </select>
          </label>
          <label>
            <span className="label">Tip raport</span>
            <select className="input" value={type} onChange={(e) => change(e.target.value as Type)}>
              <option value="general">General</option>
              <option value="vanzari">Vânzări & profit</option>
              <option value="cheltuieli">Cheltuieli</option>
              <option value="servicii">Servicii</option>
              <option value="comenzi">Comenzi</option>
            </select>
          </label>
          <button className="btn btn-dark sm:col-span-2 lg:col-span-1" onClick={() => ui.toast("Raport actualizat", { tone: "info" })}>Aplică</button>
        </div>

        {/* KPI */}
        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <ReportKpi icon={ShoppingCart} tone="violet" label="Vânzări (venituri)" value="48.500" unit="MDL" delta={12.8} foot={`${cmpLabel}: 43.200 MDL`} />
          <ReportKpi icon={Layers} tone="pink" label="Cheltuieli totale" value={n0(expTotal)} unit="MDL" delta={6.9} invert foot="Materiale 12.125 · Supl. 2.350 · Generale 14.500" />
          <ReportKpi icon={Wallet} tone="green" label="Profit" value="19.525" unit="MDL" delta={10.6} foot={`${cmpLabel}: 17.650 MDL`} />
          <ReportKpi icon={Percent} tone="yellow" label="Marjă profit" value="40,26" unit="%" deltaText="+1,8 pp" foot={`${cmpLabel}: 38,40%`} />
        </div>

        {(show("vanzari", "cheltuieli")) && (
          <div className="mt-5 grid gap-5 xl:grid-cols-12">
            {show("vanzari") && (
              <Card className={clsx(type === "vanzari" ? "xl:col-span-12" : "xl:col-span-7")}>
                <CardHeader icon={TrendingUp} title="Evoluția vânzărilor și a profitului" sub="Vânzări, profit operațional și marja de profit" action={<ChartLegend showMargin />} />
                <SalesChart data={data} height={300} showMargin showLabels={period !== "12"} />
              </Card>
            )}
            {show("cheltuieli") && (
              <Card className={clsx(type === "cheltuieli" ? "xl:col-span-12" : "xl:col-span-5")}>
                <CardHeader icon={PieChart} title="Structura cheltuielilor" sub="Decembrie 2026" />
                <div className="flex flex-col items-center gap-6 sm:flex-row">
                  <Donut data={EXPENSE_STRUCTURE} size={210} thickness={30} center={{ label: "Total", value: `${n0(expTotal)} MDL` }} />
                  <ul className="w-full flex-1 space-y-3">
                    {EXPENSE_STRUCTURE.map((e) => (
                      <li key={e.name} className="flex items-center gap-3 text-[13px]">
                        <span className="h-3 w-3 shrink-0 rounded-full" style={{ background: e.color }} />
                        <span className="flex-1">{e.name}</span>
                        <span className="w-12 text-right text-muted num">{((e.value / expTotal) * 100).toFixed(1).replace(".", ",")}%</span>
                        <span className="w-24 text-right font-bold num">{n0(e.value)} MDL</span>
                      </li>
                    ))}
                  </ul>
                </div>
                {type === "cheltuieli" && (
                  <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
                    <table className="tbl min-w-[520px]">
                      <thead><tr><th>Cheltuială generală</th><th>Categorie</th><th>Tip</th><th className="text-right">Sumă</th></tr></thead>
                      <tbody>
                        {GENERAL_EXPENSES.map((g) => (
                          <tr key={g.name}><td className="font-semibold">{g.name}</td><td className="text-muted">{g.category}</td><td>{g.recurring ? "Recurentă" : "Variabilă"}</td><td className="text-right font-semibold num">{mdl(g.amount)}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Card>
            )}
          </div>
        )}

        {show("servicii", "comenzi") && (
          <div className="mt-5 grid gap-5 2xl:grid-cols-2">
            {show("servicii") && (
              <Card pad={false} className={clsx("overflow-hidden", type === "servicii" && "2xl:col-span-2")}>
                <div className="p-5 pb-0 sm:p-6 sm:pb-0"><CardHeader icon={Layers} title="Performanța serviciilor" sub="Anul curent, ordonate după vânzări" /></div>
                <div className="overflow-x-auto">
                  <table className="tbl min-w-[640px]">
                    <thead><tr><th>#</th><th>Serviciu / produs</th><th className="text-right">Cantitate</th><th className="text-right">Vânzări</th><th className="text-right">Cost</th><th className="text-right">Profit</th><th className="text-right">Marjă</th></tr></thead>
                    <tbody>
                      {services.map((s, i) => {
                        const cost = s.cost * s.sold, profit = s.revenue - cost, m = (profit / s.revenue) * 100;
                        return (
                          <tr key={s.id}>
                            <td className="text-muted">{i + 1}</td>
                            <td><span className="flex items-center gap-2.5"><ServiceIcon kind={s.kind} size={28} /><span className="font-semibold">{s.name}</span></span></td>
                            <td className="text-right whitespace-nowrap num">{n0(s.sold)} {s.unit}</td>
                            <td className="text-right num">{n0(s.revenue)}</td>
                            <td className="text-right text-muted num">{n0(cost)}</td>
                            <td className="text-right font-bold num">{n0(profit)}</td>
                            <td className="text-right"><MarginPill m={m} /></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
            {show("comenzi") && (
              <Card pad={false} className={clsx("overflow-hidden", type === "comenzi" && "2xl:col-span-2")}>
                <div className="p-5 pb-0 sm:p-6 sm:pb-0"><CardHeader icon={ShoppingCart} title="Comenzi – performanță" sub="Pe status, valori în MDL" /></div>
                <div className="overflow-x-auto">
                  <table className="tbl min-w-[600px]">
                    <thead><tr><th>Status</th><th className="text-right">Nr. comenzi</th><th className="text-right">Valoare</th><th className="text-right">Cost total</th><th className="text-right">Profit</th><th className="text-right">Marjă</th></tr></thead>
                    <tbody>
                      {ORDER_PERF.map((r) => {
                        const Icon = r.icon;
                        const profit = r.value - r.cost;
                        return (
                          <tr key={r.label}>
                            <td><span className={clsx("inline-flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-[12.5px] font-semibold", r.tone)}><Icon className="h-4 w-4" />{r.label}</span></td>
                            <td className="text-right font-semibold num">{r.n}</td>
                            <td className="text-right num">{n0(r.value)}</td>
                            <td className="text-right text-muted num">{n0(r.cost)}</td>
                            <td className="text-right font-bold num">{n0(profit)}</td>
                            <td className="text-right"><MarginPill m={(profit / r.value) * 100} /></td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                <div className="grid grid-cols-3 gap-3 border-t border-line bg-navy-50/40 p-4 text-[12px]">
                  <div><p className="text-muted">Valoare medie / comandă</p><p className="text-[15px] font-bold num">{amount(898.15)} MDL</p></div>
                  <div><p className="text-muted">Timp mediu execuție</p><p className="text-[15px] font-bold">1,8 zile</p></div>
                  <div><p className="text-muted">Livrate la termen</p><p className="text-[15px] font-bold text-emerald-700">94%</p></div>
                </div>
              </Card>
            )}
          </div>
        )}
      </PageContainer>
    </>
  );
}

function MarginPill({ m }: { m: number }) {
  return (
    <span className={clsx("inline-block min-w-[58px] rounded-md px-2 py-1 text-center text-[12px] font-bold num", m >= 45 ? "bg-emerald-100 text-emerald-800" : m >= 30 ? "bg-emerald-50 text-emerald-700" : m >= 15 ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700")}>
      {m.toFixed(1).replace(".", ",")}%
    </span>
  );
}

function ReportKpi({ icon, tone, label, value, unit, delta, deltaText, invert, foot }: { icon: typeof Wallet; tone: Tone; label: string; value: string; unit: string; delta?: number; deltaText?: string; invert?: boolean; foot: string }) {
  return (
    <div className="card p-5">
      <div className="flex items-start gap-3.5">
        <IconTile icon={icon} tone={tone} size={48} className="rounded-full" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[13px] font-semibold text-muted">{label}</p>
            {delta !== undefined ? <Delta value={delta} invert={invert} /> : <span className="rounded-md bg-emerald-50 px-1.5 py-0.5 text-[12px] font-bold text-emerald-700">{deltaText}</span>}
          </div>
          <p className="mt-1 text-[26px] leading-tight font-extrabold tracking-[-0.03em] num">{value}<span className="ml-1 text-[15px] font-bold text-navy-400">{unit}</span></p>
          <p className="mt-1.5 truncate text-[12px] text-muted">{foot}</p>
        </div>
      </div>
    </div>
  );
}
