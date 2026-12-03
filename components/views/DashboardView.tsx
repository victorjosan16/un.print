"use client";

import clsx from "clsx";
import {
  AlertTriangle,
  ArrowRight,
  Box,
  CheckCircle2,
  ClipboardList,
  Coins,
  FilePlus2,
  Layers,
  Plus,
  Settings2,
  ShoppingCart,
  TrendingUp,
  Truck,
  Wallet,
  ChartColumnIncreasing,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { GENERAL_EXPENSES, KPI, MATERIALS, ORDERS, ORDER_COUNTS, SALES_12M, SERVICES, orderTotal, stockStatus } from "@/lib/data";
import { amount, mdl, n0, n2 } from "@/lib/format";
import { ChartLegend, SalesChart } from "@/components/charts/SalesChart";
import { KpiCard } from "@/components/ui/KpiCard";
import { Card, CardHeader, IconTile, Progress, ServiceIcon, StatusBadge, StockBadge } from "@/components/ui/primitives";
import { useUI } from "@/components/ui/ui-context";
import { PageContainer } from "@/components/shell/Page";
import { Deadline, OrderActions, OrderCard, itemsSummary, kindOf } from "./shared";
import { asset } from "@/lib/base";

export function DashboardView() {
  const ui = useUI();
  const [range, setRange] = useState("6");
  const data = SALES_12M.slice(-Number(range)).map((d) => ({ label: d.label, sales: d.sales, profit: d.direct }));
  const recent = ORDERS.slice(0, 6);
  const alerts = MATERIALS.filter((m) => stockStatus(m) !== "ok").sort((a, b) => a.stock / a.min - b.stock / b.min);
  const top = [...SERVICES].sort((a, b) => b.revenue - a.revenue).slice(0, 5);
  const revTotal = SERVICES.reduce((s, x) => s + x.revenue, 0);
  const topMax = top[0]!.revenue;
  const stockList = MATERIALS.slice(0, 5);
  const expTotal = GENERAL_EXPENSES.reduce((s, e) => s + e.amount, 0);

  return (
    <PageContainer>
      {/* Banner compact */}
      <section className="splash-bg relative overflow-hidden rounded-3xl px-5 py-6 text-white sm:px-8 sm:py-7">
        <PaintDots />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center">
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] font-semibold tracking-wide text-white/55 uppercase">Joi, 3 decembrie 2026</p>
            <h1 className="mt-1.5 text-[24px] leading-tight font-extrabold tracking-[-0.03em] sm:text-[30px]">
              Bine ai revenit, <span className="text-sun-400">Andrei</span>!
            </h1>
            <p className="mt-2 max-w-xl text-[13.5px] leading-relaxed text-white/70">
              Ai <b className="text-white">24 de comenzi în lucru</b>, dintre care 3 au termen în următoarele 48 de ore, și{" "}
              <b className="text-white">{alerts.length} materiale</b> sub pragul minim de stoc.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <button className="btn btn-primary" onClick={() => ui.open("newOrder")}>
                <Plus className="h-4 w-4" strokeWidth={2.6} /> Comandă nouă
              </button>
              <button className="btn border border-white/15 bg-white/10 text-white hover:bg-white/15" onClick={() => ui.open("stockIn")}>
                <Truck className="h-4 w-4" /> Intrare marfă
              </button>
              <Link href="/rapoarte" className="btn text-white/80 hover:bg-white/10 hover:text-white">
                Vezi rapoarte <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
          <div className="hidden items-center gap-6 lg:flex">
            <div className="grid grid-cols-1 gap-2.5">
              <BannerStat icon={ClipboardList} label="Comenzi primite azi" value="4" />
              <BannerStat icon={Truck} label="De livrat azi" value="3" />
              <BannerStat icon={Wallet} label="Încasat azi" value="1.850 MDL" />
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/brand/mascot-sm.png")} alt="Mascota un.print" className="h-[150px] w-auto drop-shadow-[0_18px_30px_rgb(0_0_0/0.35)] xl:h-[168px]" />
          </div>
        </div>
      </section>

      {/* KPI */}
      <section className="mt-5 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 2xl:grid-cols-5">
        <KpiCard icon={ShoppingCart} tone="violet" label="Total vânzări" value={n0(KPI.sales.value)} unit="MDL" delta={KPI.sales.delta} deltaSuffix="luna aceasta" spark={KPI.sales.spark} />
        <KpiCard icon={Layers} tone="sky" label="Cost materiale" value={n0(KPI.materials.value)} unit="MDL" delta={KPI.materials.delta} deltaSuffix="luna aceasta" invert spark={KPI.materials.spark} />
        <KpiCard icon={Coins} tone="orange" label="Cheltuieli suplimentare" value={n0(KPI.extra.value)} unit="MDL" delta={KPI.extra.delta} deltaSuffix="luna aceasta" invert spark={KPI.extra.spark} />
        <KpiCard icon={ChartColumnIncreasing} tone="green" label="Profit direct (din comenzi)" value={n0(KPI.directProfit.value)} unit="MDL" delta={KPI.directProfit.delta} deltaSuffix="luna aceasta" spark={KPI.directProfit.spark} />
        <KpiCard icon={Wallet} tone="pink" label="Profit operațional" value={n0(KPI.opProfit.value)} unit="MDL" delta={KPI.opProfit.delta} deltaSuffix="luna aceasta" spark={KPI.opProfit.spark} className="sm:col-span-2 lg:col-span-1" />
      </section>

      {/* Situație + grafic */}
      <section className="mt-5 grid gap-5 xl:grid-cols-12">
        <Card className="xl:col-span-5">
          <CardHeader icon={ClipboardList} title="Situația comenzilor" sub="Toate comenzile active și istoricul recent" action={<Link href="/comenzi" className="btn btn-ghost btn-sm">Toate <ArrowRight className="h-3.5 w-3.5" /></Link>} />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-2 2xl:grid-cols-4">
            <StatusTile href="/comenzi?tab=noua" icon={FilePlus2} value={ORDER_COUNTS.noua} label="Noi" cls="bg-sky-50 text-sky-700" iconCls="text-sky-600" />
            <StatusTile href="/comenzi?tab=in_lucru" icon={Settings2} value={ORDER_COUNTS.in_lucru} label="În lucru" cls="bg-amber-50 text-amber-800" iconCls="text-amber-500" />
            <StatusTile href="/comenzi?tab=finalizata" icon={CheckCircle2} value={ORDER_COUNTS.finalizata} label="Finalizate" cls="bg-emerald-50 text-emerald-800" iconCls="text-emerald-600" />
            <StatusTile href="/comenzi?tab=livrata" icon={Truck} value={ORDER_COUNTS.livrata + ORDER_COUNTS.inchisa} label="Livrate / Închise" cls="bg-violet-50 text-violet-800" iconCls="text-violet-600" />
          </div>
          <div className="mt-5 rounded-2xl border border-line p-4">
            <div className="flex items-center justify-between text-[12.5px]">
              <span className="font-semibold text-muted">Încărcare producție săptămâna aceasta</span>
              <span className="font-bold num">78%</span>
            </div>
            <div className="mt-2.5 flex h-2.5 overflow-hidden rounded-full bg-navy-100">
              <div className="bg-sky-500" style={{ width: "12%" }} />
              <div className="bg-amber-400" style={{ width: "44%" }} />
              <div className="bg-emerald-500" style={{ width: "22%" }} />
            </div>
            <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-muted">
              <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-sky-500" />Prepress</span>
              <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-amber-400" />Tipar & personalizare</span>
              <span className="flex items-center gap-1.5"><i className="h-2 w-2 rounded-full bg-emerald-500" />Finisare & ambalare</span>
            </div>
          </div>
        </Card>

        <Card className="xl:col-span-7">
          <CardHeader
            icon={TrendingUp}
            title="Evoluția vânzărilor și a profitului"
            sub="Vânzări și profit direct din comenzi, lunar"
            action={
              <select className="input input-sm w-auto" value={range} onChange={(e) => setRange(e.target.value)}>
                <option value="6">Ultimele 6 luni</option>
                <option value="12">Ultimele 12 luni</option>
                <option value="3">Ultimele 3 luni</option>
              </select>
            }
          />
          <SalesChart data={data} height={262} profitLabel="Profit direct" showLabels={range !== "12"} />
          <div className="mt-3 flex justify-center">
            <ChartLegend profitLabel="Profit direct" />
          </div>
        </Card>
      </section>

      {/* Comenzi recente + alerte stoc */}
      <section className="mt-5 grid gap-5 xl:grid-cols-12">
        <Card className="overflow-hidden xl:col-span-8" pad={false}>
          <div className="px-5 pt-5 sm:px-6 sm:pt-6">
            <CardHeader icon={ShoppingCart} title="Comenzi recente" sub="Ultimele comenzi înregistrate" action={<Link href="/comenzi" className="btn btn-ghost btn-sm text-cyan">Vezi toate comenzile <ArrowRight className="h-3.5 w-3.5" /></Link>} className="mb-3" />
          </div>
          <div className="hidden overflow-x-auto px-3 pb-3 md:block">
            <table className="tbl">
              <thead>
                <tr>
                  <th># Comandă</th>
                  <th>Client</th>
                  <th>Serviciu</th>
                  <th className="text-right">Valoare</th>
                  <th>Status</th>
                  <th>Termen</th>
                  <th className="text-right">Acțiuni</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((o) => {
                  const s = itemsSummary(o);
                  return (
                    <tr key={o.id}>
                      <td><Link href={`/comenzi/${o.id}`} className="font-bold text-cyan hover:underline">{o.nr}</Link></td>
                      <td className="max-w-[180px] truncate font-medium">{o.client}</td>
                      <td>
                        <span className="flex items-center gap-2.5">
                          <ServiceIcon kind={kindOf(o)} size={28} />
                          <span className="max-w-[220px] truncate text-muted">{s.text}</span>
                          {s.more > 0 && <span className="badge bg-navy-50 text-navy-600">+{s.more}</span>}
                        </span>
                      </td>
                      <td className="text-right font-semibold whitespace-nowrap num">{amount(orderTotal(o))} MDL</td>
                      <td><StatusBadge status={o.status} /></td>
                      <td><Deadline o={o} /></td>
                      <td><OrderActions o={o} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="divide-y divide-line border-t border-line md:hidden">
            {recent.slice(0, 4).map((o) => <OrderCard key={o.id} o={o} />)}
          </div>
        </Card>

        <Card className="xl:col-span-4">
          <CardHeader icon={AlertTriangle} title="Alerte stoc" sub={`${alerts.length} materiale necesită aprovizionare`} action={<Link href="/depozit" className="btn btn-ghost btn-sm text-cyan">Vezi stocul <ArrowRight className="h-3.5 w-3.5" /></Link>} />
          <ul className="-mx-2 space-y-1">
            {alerts.slice(0, 5).map((m) => {
              const st = stockStatus(m);
              return (
                <li key={m.id} className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-navy-50/60" onClick={() => ui.open("material", { material: m })}>
                  <IconTile icon={Box} tone={st === "aproape" ? "orange" : "red"} size={38} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold">{m.name}</p>
                    <p className="text-[11.5px] text-muted num">
                      În stoc: <b className="text-ink">{n2(m.stock)} {m.unit}</b> · Prag minim: {n2(m.min)} {m.unit}
                    </p>
                    <Progress value={(m.stock / m.min) * 100} tone={st === "aproape" ? "amber" : "red"} className="mt-1.5" />
                  </div>
                  <StockBadge status={st} />
                </li>
              );
            })}
          </ul>
          <button className="btn btn-secondary mt-3 w-full" onClick={() => ui.open("stockIn")}>
            <Truck className="h-4 w-4" /> Comandă aprovizionare
          </button>
        </Card>
      </section>

      {/* Top servicii + cheltuieli + termene */}
      <section className="mt-5 grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
        <Card>
          <CardHeader icon={TrendingUp} title="Cele mai vândute servicii" sub="Pondere în vânzări, anul curent" action={<Link href="/rapoarte" className="btn btn-ghost btn-sm">Raport</Link>} />
          <ol className="space-y-3.5">
            {top.map((s, i) => (
              <li key={s.id} className="flex items-center gap-3">
                <span className="w-4 text-[12px] font-bold text-subtle num">{i + 1}</span>
                <ServiceIcon kind={s.kind} size={34} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <p className="truncate text-[13px] font-semibold">{s.name}</p>
                    <p className="shrink-0 text-[13px] font-bold num">{Math.round((s.revenue / revTotal) * 100)}%</p>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <Progress value={(s.revenue / topMax) * 100} tone={(["violet", "sky", "pink", "yellow", "navy"] as const)[i]} />
                    <span className="w-20 shrink-0 text-right text-[11px] text-muted num">{n0(s.revenue)} MDL</span>
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </Card>

        <Card>
          <CardHeader icon={Wallet} title="Cheltuieli generale luna aceasta" sub="Costuri fixe și operaționale" action={<Link href="/setari?tab=financiar" className="btn btn-ghost btn-sm">Gestionează</Link>} />
          <div className="mb-4 flex items-end justify-between rounded-2xl bg-navy-50 px-4 py-3">
            <div>
              <p className="text-[12px] font-semibold text-muted">Total cheltuieli generale · decembrie</p>
              <p className="text-[22px] font-extrabold tracking-tight num">{mdl(expTotal)}</p>
            </div>
            <span className="badge bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200">−4,2% vs. nov.</span>
          </div>
          <ul className="divide-y divide-line">
            {GENERAL_EXPENSES.slice(0, 6).map((e) => (
              <li key={e.name} className="flex items-center justify-between gap-3 py-2.5 text-[13px]">
                <span className="flex min-w-0 items-center gap-2.5">
                  <span className={clsx("h-2 w-2 shrink-0 rounded-full", e.recurring ? "bg-navy-800" : "bg-magenta")} />
                  <span className="truncate">{e.name}</span>
                </span>
                <span className="shrink-0 font-semibold num">{amount(e.amount)} MDL</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card className="lg:col-span-2 xl:col-span-1">
          <CardHeader icon={Box} title="Depozit – situație stoc" sub={`Valoare stoc: ${mdl(KPI.stock.value)}`} action={<Link href="/depozit" className="btn btn-ghost btn-sm text-cyan">Vezi depozitul <ArrowRight className="h-3.5 w-3.5" /></Link>} />
          <ul className="divide-y divide-line">
            {stockList.map((m) => (
              <li key={m.id} className="flex items-center gap-3 py-2.5">
                <IconTile icon={Box} tone={stockStatus(m) === "ok" ? "navy" : stockStatus(m) === "aproape" ? "orange" : "red"} size={34} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-semibold">{m.name}</p>
                  <p className="text-[11.5px] text-muted num">Stoc: {n2(m.stock)} {m.unit} · {amount(m.price)} MDL/{m.unit}</p>
                </div>
                <StockBadge status={stockStatus(m)} />
              </li>
            ))}
          </ul>
        </Card>
      </section>
    </PageContainer>
  );
}

function StatusTile({ href, icon: Icon, value, label, cls, iconCls }: { href: string; icon: typeof Box; value: number; label: string; cls: string; iconCls: string }) {
  return (
    <Link href={href} className={clsx("group flex flex-col items-center rounded-2xl px-3 py-4 text-center transition hover:-translate-y-0.5 hover:shadow-raise", cls)}>
      <Icon className={clsx("h-6 w-6", iconCls)} strokeWidth={1.9} />
      <span className="mt-2 text-[28px] leading-none font-extrabold tracking-tight text-ink num">{value}</span>
      <span className="mt-1.5 text-[12px] font-semibold">{label}</span>
    </Link>
  );
}

function BannerStat({ icon: Icon, label, value }: { icon: typeof Box; label: string; value: string }) {
  return (
    <div className="flex min-w-[200px] items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] px-3.5 py-2.5 backdrop-blur">
      <Icon className="h-[18px] w-[18px] text-sun-400" />
      <span className="flex-1 text-[12.5px] text-white/70">{label}</span>
      <span className="text-[14px] font-bold num">{value}</span>
    </div>
  );
}

/** Small, controlled paint accents in brand colours. */
function PaintDots() {
  return (
    <svg className="pointer-events-none absolute -top-6 right-[30%] hidden h-40 w-40 opacity-60 lg:block" viewBox="0 0 100 100" aria-hidden>
      <circle cx="20" cy="30" r="6" fill="#e4087e" />
      <circle cx="34" cy="18" r="3" fill="#0aa3dc" />
      <circle cx="12" cy="52" r="2.5" fill="#ffc81f" />
      <circle cx="44" cy="40" r="2" fill="#ff7a1a" />
    </svg>
  );
}
