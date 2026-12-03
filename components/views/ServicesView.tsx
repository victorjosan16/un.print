"use client";

import clsx from "clsx";
import { Boxes, Copy, LayoutGrid, Layers, List, MoreHorizontal, Pencil, Percent, Plus, Search, Tags, Trash2, Trophy, Power } from "lucide-react";
import { useMemo, useState } from "react";
import { SERVICES, SERVICE_CATEGORIES, materialById, type Service } from "@/lib/data";
import { amount, n0 } from "@/lib/format";
import { Dropdown } from "@/components/ui/Dropdown";
import { KpiCard } from "@/components/ui/KpiCard";
import { Badge, Card, EmptyState, Progress, Segmented, ServiceIcon } from "@/components/ui/primitives";
import { useUI } from "@/components/ui/ui-context";
import { PageContainer, PageHeader, SubNav, setTabParam } from "@/components/shell/Page";

type Tab = "lista" | "categorii" | "retete";
const margin = (s: Service) => ((s.price - s.cost) / s.price) * 100;
const mTone = (m: number) => (m >= 55 ? "text-emerald-700" : m >= 35 ? "text-amber-600" : "text-rose-600");
const mBar = (m: number) => (m >= 55 ? "green" : m >= 35 ? "amber" : "red") as "green" | "amber" | "red";

export function ServicesView({ initialTab }: { initialTab?: string }) {
  const ui = useUI();
  const [tab, setTab] = useState<Tab>((["categorii", "retete"].includes(initialTab ?? "") ? initialTab : "lista") as Tab);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Toate");
  const [status, setStatus] = useState("toate");
  const [view, setView] = useState<"table" | "grid">("table");

  const list = useMemo(
    () =>
      SERVICES.filter(
        (s) =>
          (cat === "Toate" || s.category === cat) &&
          (status === "toate" || (status === "active" ? s.active : !s.active)) &&
          (!q || s.name.toLowerCase().includes(q.toLowerCase())),
      ),
    [q, cat, status],
  );
  const avgMargin = SERVICES.reduce((s, x) => s + margin(x), 0) / SERVICES.length;
  const best = [...SERVICES].sort((a, b) => b.revenue - b.cost * b.sold - (a.revenue - a.cost * a.sold))[0]!;
  const change = (t: Tab) => { setTab(t); setTabParam(t); };

  const actions = (s: Service) => (
    <Dropdown
      width={210}
      trigger={({ toggle }) => <button className="btn btn-ghost btn-icon h-8 w-8" onClick={toggle} aria-label="Acțiuni"><MoreHorizontal className="h-4 w-4" /></button>}
      items={[
        { label: "Editează", icon: Pencil, onClick: () => ui.open("service", { service: s }) },
        { label: "Duplică", icon: Copy, onClick: () => ui.toast(`„${s.name}” duplicat`) },
        { label: s.active ? "Dezactivează" : "Activează", icon: Power, onClick: () => ui.toast(s.active ? "Serviciu dezactivat" : "Serviciu activat") },
        { divider: true },
        { label: "Șterge", icon: Trash2, danger: true, onClick: () => ui.open("confirmDelete", { entity: "serviciul", name: `„${s.name}”` }) },
      ]}
    />
  );

  return (
    <>
      <SubNav
        section="Servicii"
        icon={Layers}
        value={tab}
        onChange={change}
        tabs={[
          { value: "lista", label: "Listă servicii", count: SERVICES.length },
          { value: "categorii", label: "Categorii", count: SERVICE_CATEGORIES.length },
          { value: "retete", label: "Rețete materiale" },
        ]}
      />
      <PageContainer>
        <PageHeader
          title="Servicii"
          sub="Catalogul de produse și servicii, cu prețuri, costuri estimate și marje."
          actions={<button className="btn btn-primary" onClick={() => ui.open("service")}><Plus className="h-4 w-4" strokeWidth={2.6} /> Serviciu nou</button>}
        />
        <div className="mb-5 grid gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          <KpiCard icon={Layers} tone="yellow" label="Servicii active" value={String(SERVICES.filter((s) => s.active).length)} unit={`/ ${SERVICES.length}`} foot={<span className="text-[12px] text-muted">1 serviciu inactiv</span>} />
          <KpiCard icon={Percent} tone="green" label="Marjă medie" value={avgMargin.toFixed(1).replace(".", ",")} unit="%" delta={1.8} deltaSuffix="față de luna trecută" />
          <KpiCard icon={Trophy} tone="violet" label="Cel mai profitabil" value={n0(best.revenue - best.cost * best.sold)} unit="MDL" foot={<span className="text-[12px] text-muted">{best.name}</span>} />
          <KpiCard icon={Tags} tone="sky" label="Categorii" value={String(SERVICE_CATEGORIES.length)} unit="" foot={<span className="text-[12px] text-muted">Print, textile, decor, promo</span>} />
        </div>

        {tab === "lista" && (
          <div className="card overflow-hidden">
            <div className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
              <div className="relative flex-1 lg:max-w-sm">
                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle" />
                <input className="input pl-10" placeholder="Caută serviciu…" value={q} onChange={(e) => setQ(e.target.value)} />
              </div>
              <select className="input w-full lg:w-48" value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="toate">Toate statusurile</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
              </select>
              <Segmented value={view} onChange={setView} className="lg:ml-auto" options={[{ value: "table", label: <><List className="h-4 w-4" /> Tabel</> }, { value: "grid", label: <><LayoutGrid className="h-4 w-4" /> Carduri</> }]} />
            </div>
            <div className="scroll-x flex gap-2 px-4 pb-4">
              {["Toate", ...SERVICE_CATEGORIES.map((c) => c.name)].map((c) => (
                <button key={c} className={clsx("chip", cat === c && "chip-active")} onClick={() => setCat(c)}>
                  {c !== "Toate" && <span className={clsx("h-2 w-2 rounded-full", SERVICE_CATEGORIES.find((x) => x.name === c)?.color)} />}
                  {c}
                </button>
              ))}
            </div>
            {list.length === 0 ? (
              <div className="border-t border-line"><EmptyState icon={Layers} title="Niciun serviciu găsit" text="Modifică filtrele sau adaugă un serviciu nou." action={<button className="btn btn-primary" onClick={() => ui.open("service")}><Plus className="h-4 w-4" /> Serviciu nou</button>} /></div>
            ) : view === "table" ? (
              <div className="overflow-x-auto border-t border-line">
                <table className="tbl min-w-[900px]">
                  <thead>
                    <tr><th>Denumire</th><th>Categorie</th><th className="text-right">Preț vânzare</th><th className="text-right">Cost estimat</th><th className="w-[180px]">Marjă</th><th className="text-right">Vândute (an)</th><th>Status</th><th className="text-right">Acțiuni</th></tr>
                  </thead>
                  <tbody>
                    {list.map((s) => {
                      const m = margin(s);
                      return (
                        <tr key={s.id} className={clsx(!s.active && "opacity-60")}>
                          <td>
                            <button className="flex items-center gap-3 text-left" onClick={() => ui.open("service", { service: s })}>
                              <ServiceIcon kind={s.kind} size={36} />
                              <span>
                                <span className="block font-semibold hover:text-cyan">{s.name}</span>
                                <span className="block text-[12px] text-muted">UM: {s.unit} · {s.recipe.length} materiale în rețetă</span>
                              </span>
                            </button>
                          </td>
                          <td><span className="flex items-center gap-2 text-muted"><span className={clsx("h-2 w-2 rounded-full", SERVICE_CATEGORIES.find((c) => c.name === s.category)?.color)} />{s.category}</span></td>
                          <td className="text-right font-bold whitespace-nowrap num">{amount(s.price)} MDL</td>
                          <td className="text-right whitespace-nowrap text-muted num">{amount(s.cost)} MDL</td>
                          <td>
                            <div className="flex items-center gap-2.5">
                              <Progress value={m} tone={mBar(m)} />
                              <span className={clsx("w-12 text-right text-[12.5px] font-bold num", mTone(m))}>{m.toFixed(1).replace(".", ",")}%</span>
                            </div>
                          </td>
                          <td className="text-right num">{n0(s.sold)} {s.unit}</td>
                          <td>{s.active ? <Badge tone="green">Activ</Badge> : <Badge>Inactiv</Badge>}</td>
                          <td>
                            <div className="flex justify-end">
                              <button className="btn btn-ghost btn-icon h-8 w-8" onClick={() => ui.open("service", { service: s })} aria-label="Editează"><Pencil className="h-4 w-4" /></button>
                              {actions(s)}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="grid gap-4 border-t border-line bg-navy-50/40 p-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
                {list.map((s) => {
                  const m = margin(s);
                  return (
                    <div key={s.id} className={clsx("card p-4", !s.active && "opacity-60")}>
                      <div className="flex items-start justify-between">
                        <ServiceIcon kind={s.kind} size={44} />
                        <div className="flex items-center gap-1">{s.active ? <Badge tone="green">Activ</Badge> : <Badge>Inactiv</Badge>}{actions(s)}</div>
                      </div>
                      <p className="mt-3 text-[14px] font-bold">{s.name}</p>
                      <p className="text-[12px] text-muted">{s.category}</p>
                      <div className="mt-4 grid grid-cols-3 gap-2 text-[12px]">
                        <div><p className="text-muted">Preț</p><p className="font-bold num">{amount(s.price)}</p></div>
                        <div><p className="text-muted">Cost</p><p className="font-semibold num">{amount(s.cost)}</p></div>
                        <div><p className="text-muted">Marjă</p><p className={clsx("font-bold num", mTone(m))}>{m.toFixed(0)}%</p></div>
                      </div>
                      <Progress value={m} tone={mBar(m)} className="mt-3" />
                      <button className="btn btn-secondary btn-sm mt-4 w-full" onClick={() => ui.open("service", { service: s })}><Pencil className="h-3.5 w-3.5" /> Editează</button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {tab === "categorii" && (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {SERVICE_CATEGORIES.map((c) => {
              const items = SERVICES.filter((s) => s.category === c.name);
              const rev = items.reduce((s, x) => s + x.revenue, 0);
              const m = items.length ? items.reduce((s, x) => s + margin(x), 0) / items.length : 0;
              return (
                <Card key={c.id}>
                  <div className="flex items-center gap-3">
                    <span className={clsx("h-10 w-1.5 rounded-full", c.color)} />
                    <div className="flex-1">
                      <p className="text-[15px] font-bold">{c.name}</p>
                      <p className="text-[12.5px] text-muted">{items.length} servicii</p>
                    </div>
                    <button className="btn btn-ghost btn-icon" onClick={() => ui.toast("Editare categorie", { tone: "info" })} aria-label="Editează categoria"><Pencil className="h-4 w-4" /></button>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-navy-50 p-3"><p className="text-[11.5px] text-muted">Vânzări (an)</p><p className="text-[16px] font-extrabold num">{n0(rev)} MDL</p></div>
                    <div className="rounded-xl bg-navy-50 p-3"><p className="text-[11.5px] text-muted">Marjă medie</p><p className={clsx("text-[16px] font-extrabold num", mTone(m))}>{m.toFixed(1).replace(".", ",")}%</p></div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {items.map((s) => <span key={s.id} className="badge bg-white text-navy-600 ring-1 ring-line">{s.name}</span>)}
                  </div>
                </Card>
              );
            })}
            <button className="flex min-h-[200px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-line-strong text-muted transition hover:border-navy-400 hover:text-ink" onClick={() => ui.toast("Categorie nouă creată", { tone: "info" })}>
              <Plus className="h-6 w-6" />
              <span className="mt-2 text-[13.5px] font-semibold">Categorie nouă</span>
            </button>
          </div>
        )}

        {tab === "retete" && (
          <div className="grid gap-4 lg:grid-cols-2">
            {SERVICES.filter((s) => s.recipe.length).map((s) => {
              const cost = s.recipe.reduce((t, r) => t + (materialById(r.materialId)?.price ?? 0) * r.qty, 0);
              return (
                <Card key={s.id}>
                  <div className="flex items-center gap-3">
                    <ServiceIcon kind={s.kind} size={40} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[14px] font-bold">{s.name}</p>
                      <p className="text-[12px] text-muted">Cost materiale / {s.unit}: <b className="text-ink num">{amount(cost)} MDL</b></p>
                    </div>
                    <button className="btn btn-secondary btn-sm" onClick={() => ui.open("service", { service: s })}><Boxes className="h-3.5 w-3.5" /> Editează rețeta</button>
                  </div>
                  <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
                    {s.recipe.map((r) => {
                      const m = materialById(r.materialId)!;
                      return (
                        <li key={r.materialId} className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-[13px]">
                          <span className="min-w-0 truncate"><span className="mr-2 text-[11.5px] font-semibold text-subtle">{m.code}</span>{m.name}</span>
                          <span className="shrink-0 text-muted num">{r.qty.toLocaleString("ro-RO")} {m.unit} · <b className="text-ink">{amount(r.qty * m.price)}</b></span>
                        </li>
                      );
                    })}
                  </ul>
                </Card>
              );
            })}
          </div>
        )}
      </PageContainer>
    </>
  );
}
