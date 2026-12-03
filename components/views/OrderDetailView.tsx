"use client";

import clsx from "clsx";
import {
  ArrowLeft,
  Boxes,
  Check,
  ChevronDown,
  Copy,
  FileDown,
  FileImage,
  FileText,
  History,
  Lock,
  Mail,
  MapPin,
  MoreHorizontal,
  Paperclip,
  Phone,
  Plus,
  Printer,
  Receipt,
  RotateCcw,
  Save,
  ShoppingBag,
  StickyNote,
  Trash2,
  Upload,
  UserRound,
  Wallet,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CLIENTS, USERS, clientByName, orderExpenses, orderMaterials, orderTotal, userById, type Material, type Order } from "@/lib/data";
import { amount, mdl, n2 } from "@/lib/format";
import { ORDER_STATUS, STATUS_FLOW, type OrderStatus } from "@/lib/status";
import { Dropdown } from "@/components/ui/Dropdown";
import { Avatar, Card, CardHeader, IconTile, PriorityBadge, ServiceIcon, StatusBadge } from "@/components/ui/primitives";
import { useUI } from "@/components/ui/ui-context";
import { PageContainer, SubNav } from "@/components/shell/Page";
import { kindOf } from "./shared";
import { SERVICES } from "@/lib/data";

type MatLine = { material: Material; qty: number };
type Expense = { name: string; type: string; amount: number };


export function OrderDetailView({ order }: { order: Order }) {
  const ui = useUI();
  const client = clientByName(order.client) ?? CLIENTS[0]!;
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [owner, setOwner] = useState(order.owner);
  const [materials, setMaterials] = useState<MatLine[]>(() => orderMaterials(order));
  const [expenses, setExpenses] = useState<Expense[]>(() => orderExpenses(order));
  const [notes, setNotes] = useState([
    { who: "u4", when: "03 dec., 09:20", text: "Clienta dorește fiecare cană ambalată individual, în cutie." },
    { who: "u3", when: "03 dec., 10:05", text: "Design aprobat de client. Livrare prin curier." },
  ]);
  const [note, setNote] = useState("");

  const total = orderTotal(order);
  const discount = 0;
  const matCost = materials.reduce((s, m) => s + m.qty * m.material.price, 0);
  const expCost = expenses.reduce((s, e) => s + e.amount, 0);
  const profit = total - discount - matCost - expCost;
  const margin = (profit / total) * 100;
  const paid = order.paid ? total : total / 2;
  const closed = status === "inchisa";
  const idx = STATUS_FLOW.indexOf(status);

  const changeStatus = (to: OrderStatus) => ui.open("confirmStatus", { nr: order.nr, from: status, to, onDone: setStatus });

  return (
    <>
      <SubNav section="Comenzi" icon={ShoppingBag} crumbs={[{ label: "Listă", href: "/comenzi" }, { label: order.nr }]} right={<span className="text-[12px] text-muted">Salvat automat · acum 2 min</span>} />
      <PageContainer className="pb-36 lg:pb-10">
        {/* header */}
        <div className="card overflow-hidden">
          <div className="flex flex-col gap-4 p-5 sm:p-6 lg:flex-row lg:items-start">
            <Link href="/comenzi" className="btn btn-secondary btn-icon hidden shrink-0 lg:inline-flex" aria-label="Înapoi la comenzi">
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-[22px] font-extrabold tracking-[-0.025em] sm:text-[26px]">Comanda {order.nr}</h1>
                <StatusBadge status={status} className="px-3 py-1.5 text-[12.5px]" />
                <PriorityBadge priority={order.priority} />
                {closed && <span className="badge bg-slate-100 text-slate-600"><Lock className="h-3 w-3" /> Doar citire</span>}
              </div>
              <p className="mt-1.5 text-[13px] text-muted">
                Creată {order.date}, 09:14 de <b className="font-semibold text-ink">Diana Cojocaru</b> · Termen <b className="font-semibold text-ink">{order.deadline} 2026</b> · Sursă: telefon
              </p>
            </div>
            <div className="flex flex-nowrap gap-2 max-sm:w-full">
              <button className="btn btn-secondary max-sm:hidden" onClick={() => ui.toast("Fișa comenzii trimisă la imprimantă", { tone: "info" })}>
                <Printer className="h-4 w-4" /> <span className="max-sm:hidden">Print</span>
              </button>
              <button className="btn btn-secondary max-sm:hidden" onClick={() => ui.toast(`comanda-${order.id}.pdf descărcat`)}>
                <FileDown className="h-4 w-4" /> <span className="max-sm:hidden">Export PDF</span>
              </button>
              <Dropdown
                width={230}
                className="max-sm:flex-1 [&>button]:max-sm:w-full"
                trigger={({ toggle }) => (
                  <button className="btn btn-dark max-sm:flex-1" onClick={toggle} disabled={closed}>
                    Schimbă status <ChevronDown className="h-4 w-4" />
                  </button>
                )}
                items={[
                  { heading: "Mută comanda în" },
                  ...STATUS_FLOW.filter((s) => s !== status).map((s) => ({ label: ORDER_STATUS[s].label, onClick: () => (s === "inchisa" ? ui.open("closeOrder", { nr: order.nr, total, profit, onDone: () => setStatus("inchisa") }) : changeStatus(s)) })),
                ]}
              />
              <button className="btn btn-primary max-lg:hidden" onClick={() => ui.toast("Modificările au fost salvate")}>
                <Save className="h-4 w-4" /> Salvează
              </button>
              <Dropdown
                trigger={({ toggle }) => (
                  <button className="btn btn-secondary btn-icon" onClick={toggle} aria-label="Alte acțiuni">
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
                )}
                items={[
                  { label: "Tipărește fișa", icon: Printer, onClick: () => ui.toast("Fișa comenzii trimisă la imprimantă", { tone: "info" }) },
                  { label: "Export PDF", icon: FileDown, onClick: () => ui.toast(`comanda-${order.id}.pdf descărcat`) },
                  { divider: true },
                  { label: "Duplică comanda", icon: Copy, onClick: () => ui.toast("Comanda #00129 creată ca duplicat") },
                  closed
                    ? { label: "Redeschide comanda", icon: RotateCcw, onClick: () => ui.open("reopenOrder", { nr: order.nr, onDone: setStatus }) }
                    : { label: "Închide comanda", icon: Lock, onClick: () => ui.open("closeOrder", { nr: order.nr, total, profit, onDone: () => setStatus("inchisa") }) },
                  { divider: true },
                  { label: "Șterge comanda", icon: Trash2, danger: true, onClick: () => ui.open("confirmDelete", { entity: "comanda", name: order.nr }) },
                ]}
              />
            </div>
          </div>
          {/* stepper */}
          <div className="scroll-x border-t border-line bg-navy-50/40 px-5 py-4 sm:px-6">
            <ol className="flex min-w-[620px] items-center">
              {STATUS_FLOW.map((s, i) => {
                const done = i < idx, current = i === idx;
                return (
                  <li key={s} className="flex flex-1 items-center last:flex-none">
                    <button type="button" disabled={closed || i === idx} onClick={() => (s === "inchisa" ? ui.open("closeOrder", { nr: order.nr, total, profit, onDone: () => setStatus("inchisa") }) : changeStatus(s))} className="flex items-center gap-2.5 disabled:cursor-default">
                      <span className={clsx("flex h-8 w-8 items-center justify-center rounded-full text-[12px] font-bold ring-4 transition", done ? "bg-emerald-500 text-white ring-emerald-100" : current ? "bg-sun-400 text-navy-950 ring-sun-100" : "bg-white text-subtle ring-navy-100")}>
                        {done ? <Check className="h-4 w-4" strokeWidth={3} /> : i + 1}
                      </span>
                      <span className="text-left">
                        <span className={clsx("block text-[13px] font-semibold", current ? "text-ink" : done ? "text-ink" : "text-muted")}>{ORDER_STATUS[s].label}</span>
                        <span className="block text-[11px] text-subtle">{done ? ["03 dec., 09:14", "03 dec., 10:12", "—", "—"][i] : current ? "Etapa curentă" : "În așteptare"}</span>
                      </span>
                    </button>
                    {i < STATUS_FLOW.length - 1 && <span className={clsx("mx-3 h-0.5 flex-1 rounded-full", i < idx ? "bg-emerald-400" : "bg-navy-100")} />}
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        <div className="mt-5 grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px] xl:grid-cols-[minmax(0,1fr)_400px]">
          <div className="space-y-5">
            {/* servicii */}
            <Card pad={false} className="overflow-hidden">
              <div className="p-5 pb-0 sm:p-6 sm:pb-0">
                <CardHeader icon={ShoppingBag} title="Servicii / produse" sub={`${order.items.length} poziții pe comandă`} action={!closed && <button className="btn btn-secondary btn-sm" onClick={() => ui.open("newOrder")}><Plus className="h-4 w-4" /> Adaugă serviciu</button>} />
              </div>
              <div className="overflow-x-auto">
                <table className="tbl min-w-[560px]">
                  <thead><tr><th>Serviciu</th><th className="text-right">Cantitate</th><th className="text-right">Preț unitar</th><th className="text-right">Subtotal</th></tr></thead>
                  <tbody>
                    {order.items.map((it) => {
                      const svc = SERVICES.find((s) => s.id === it.serviceId);
                      return (
                        <tr key={it.label}>
                          <td>
                            <span className="flex items-center gap-3">
                              <ServiceIcon kind={svc?.kind ?? kindOf(order)} size={34} />
                              <span>
                                <span className="block font-semibold">{it.label}</span>
                                <span className="block text-[12px] text-muted">{svc?.category}</span>
                              </span>
                            </span>
                          </td>
                          <td className="text-right whitespace-nowrap num">{it.qty.toLocaleString("ro-RO")} {it.unit}</td>
                          <td className="text-right num">{amount(it.price)} MDL</td>
                          <td className="text-right font-bold num">{amount(it.qty * it.price)} MDL</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <div className="flex flex-col items-end gap-1 border-t border-line bg-navy-50/40 px-6 py-4 text-[13px]">
                <div className="flex w-64 justify-between"><span className="text-muted">Subtotal</span><span className="font-semibold num">{mdl(total)}</span></div>
                <div className="flex w-64 justify-between"><span className="text-muted">Reducere</span><span className="font-semibold num">{mdl(discount)}</span></div>
                <div className="mt-1 flex w-64 justify-between border-t border-line pt-2 text-[15px]"><span className="font-bold">Total comandă</span><span className="font-extrabold num">{mdl(total - discount)}</span></div>
              </div>
            </Card>

            {/* materiale */}
            <Card pad={false} className="overflow-hidden">
              <div className="p-5 pb-0 sm:p-6 sm:pb-0">
                <CardHeader icon={Boxes} title="Materiale consumate" sub="Descărcate din depozit la finalizare" action={!closed && <button className="btn btn-secondary btn-sm" onClick={() => ui.open("addFromStock", { nr: order.nr, onAdd: (l: MatLine) => setMaterials((m) => [...m, l]) })}><Plus className="h-4 w-4" /> Adaugă din depozit</button>} />
              </div>
              <div className="overflow-x-auto">
                <table className="tbl min-w-[560px]">
                  <thead><tr><th>Material</th><th className="text-right">Cantitate</th><th className="text-right">Cost unitar</th><th className="text-right">Cost total</th><th className="w-10" /></tr></thead>
                  <tbody>
                    {materials.map((m, i) => (
                      <tr key={i}>
                        <td>
                          <p className="font-semibold">{m.material.name}</p>
                          <p className="text-[12px] text-muted">{m.material.code} · {m.material.location}</p>
                        </td>
                        <td className="text-right whitespace-nowrap num">{m.qty.toLocaleString("ro-RO", { maximumFractionDigits: 4 })} {m.material.unit}</td>
                        <td className="text-right num">{amount(m.material.price)} MDL</td>
                        <td className="text-right font-semibold num">{amount(m.qty * m.material.price)} MDL</td>
                        <td>
                          {!closed && (
                            <button className="btn btn-ghost btn-icon h-8 w-8 text-subtle hover:text-rose-600" onClick={() => setMaterials((ms) => ms.filter((_, j) => j !== i))} aria-label="Elimină">
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-between border-t border-line bg-navy-50/40 px-6 py-3.5 text-[13px]"><span className="text-muted">Total materiale</span><b className="num">{mdl(matCost)}</b></div>
            </Card>

            {/* cheltuieli */}
            <Card>
              <CardHeader icon={Receipt} title="Cheltuieli suplimentare" sub="Costuri directe care nu provin din depozit" action={!closed && <button className="btn btn-secondary btn-sm" onClick={() => ui.open("addExpense", { nr: order.nr, onAdd: (e: Expense) => setExpenses((x) => [...x, e]) })}><Plus className="h-4 w-4" /> Adaugă cheltuială</button>} />
              <ul className="divide-y divide-line rounded-2xl border border-line">
                {expenses.map((e, i) => (
                  <li key={i} className="flex items-center gap-3 px-4 py-3">
                    <IconTile icon={Receipt} tone="pink" size={34} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[13px] font-semibold">{e.name}</p>
                      <p className="text-[12px] text-muted">{e.type}</p>
                    </div>
                    <span className="text-[13.5px] font-bold num">{amount(e.amount)} MDL</span>
                    {!closed && (
                      <button className="btn btn-ghost btn-icon h-8 w-8 text-subtle hover:text-rose-600" onClick={() => setExpenses((x) => x.filter((_, j) => j !== i))} aria-label="Elimină">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </li>
                ))}
                {!expenses.length && <li className="p-5 text-center text-[13px] text-muted">Nicio cheltuială suplimentară.</li>}
              </ul>
            </Card>

            <div className="grid gap-5 xl:grid-cols-2">
              {/* fișiere */}
              <Card>
                <CardHeader icon={Paperclip} title="Fișiere" sub="Machete, bun de tipar, documente" />
                <ul className="space-y-2">
                  {[
                    { n: "design-cana-maria-rusu-v2.pdf", s: "4,2 MB · ieri, 16:40", i: FileText, t: "red" as const },
                    { n: "fotografie-client.jpg", s: "1,1 MB · 02 dec.", i: FileImage, t: "orange" as const },
                    { n: "aprobare-design-00128.pdf", s: "380 KB · azi, 10:02", i: FileText, t: "green" as const },
                  ].map((f) => (
                    <li key={f.n} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5">
                      <IconTile icon={f.i} tone={f.t} size={34} />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[13px] font-semibold">{f.n}</p>
                        <p className="text-[11.5px] text-muted">{f.s}</p>
                      </div>
                      <button className="btn btn-ghost btn-icon h-8 w-8" onClick={() => ui.toast(`${f.n} descărcat`)} aria-label="Descarcă"><FileDown className="h-4 w-4" /></button>
                    </li>
                  ))}
                </ul>
                {!closed && (
                  <label className="mt-3 flex cursor-pointer flex-col items-center rounded-2xl border border-dashed border-line-strong bg-navy-50/50 px-4 py-5 text-center transition hover:border-cyan hover:bg-sky-50/40">
                    <Upload className="h-5 w-5 text-navy-400" />
                    <span className="mt-1.5 text-[13px] font-semibold">Trage fișierele aici sau <span className="text-cyan">alege</span></span>
                    <span className="text-[11.5px] text-muted">PDF, AI, PSD, JPG, PNG · max. 200 MB</span>
                    <input type="file" className="hidden" multiple onChange={() => ui.toast("Fișier încărcat")} />
                  </label>
                )}
              </Card>

              {/* note */}
              <Card>
                <CardHeader icon={StickyNote} title="Note interne" sub="Vizibile doar echipei" />
                <ul className="space-y-3">
                  {notes.map((n, i) => {
                    const u = userById(n.who);
                    return (
                      <li key={i} className="flex gap-3">
                        <Avatar name={u.name} color={u.color} size={30} />
                        <div className="min-w-0 flex-1 rounded-2xl rounded-tl-md bg-navy-50 px-3.5 py-2.5">
                          <p className="text-[12px]"><b>{u.name}</b> <span className="text-subtle">· {n.when}</span></p>
                          <p className="mt-0.5 text-[13px]">{n.text}</p>
                        </div>
                      </li>
                    );
                  })}
                </ul>
                {!closed && (
                  <div className="mt-3 flex gap-2">
                    <input className="input" placeholder="Adaugă o notă…" value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => e.key === "Enter" && note.trim() && (setNotes((n) => [...n, { who: "u1", when: "acum", text: note.trim() }]), setNote(""))} />
                    <button className="btn btn-dark" disabled={!note.trim()} onClick={() => { setNotes((n) => [...n, { who: "u1", when: "acum", text: note.trim() }]); setNote(""); }}>Adaugă</button>
                  </div>
                )}
              </Card>
            </div>
          </div>

          {/* right column */}
          <div className="space-y-5">
            <section className="relative overflow-hidden rounded-2xl bg-navy-950 p-5 text-white shadow-raise sm:p-6">
              <div className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-magenta/25 blur-3xl" />
              <div className="relative">
                <div className="flex items-center gap-2.5">
                  <Wallet className="h-[18px] w-[18px] text-sun-400" />
                  <h3 className="text-[15px] font-bold">Rezultat financiar</h3>
                </div>
                <dl className="mt-4 space-y-2.5 text-[13px]">
                  <Row k="Valoare comandă" v={mdl(total - discount)} />
                  <Row k="− Materiale consumate" v={mdl(matCost)} muted />
                  <Row k="− Cheltuieli suplimentare" v={mdl(expCost)} muted />
                </dl>
                <div className="mt-4 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
                  <p className="text-[12px] font-semibold text-white/60">Profit direct</p>
                  <p className={clsx("mt-0.5 text-[28px] leading-tight font-extrabold tracking-tight num", profit >= 0 ? "text-sun-400" : "text-rose-400")}>{mdl(profit)}</p>
                  <div className="mt-3 flex items-center gap-3">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/10">
                      <div className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sun-400" style={{ width: `${Math.max(0, Math.min(100, margin))}%` }} />
                    </div>
                    <span className="text-[12.5px] font-bold num">{margin.toFixed(1).replace(".", ",")}% marjă</span>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2 text-[12px]">
                  <div className="rounded-xl bg-white/[0.06] px-3 py-2.5">
                    <p className="text-white/55">Încasat</p>
                    <p className="mt-0.5 text-[14px] font-bold text-emerald-300 num">{mdl(paid)}</p>
                  </div>
                  <div className="rounded-xl bg-white/[0.06] px-3 py-2.5">
                    <p className="text-white/55">Rest de plată</p>
                    <p className="mt-0.5 text-[14px] font-bold num">{mdl(total - paid)}</p>
                  </div>
                </div>
              </div>
            </section>

            <Card>
              <CardHeader icon={UserRound} title="Client" action={<span className="badge bg-navy-50 text-navy-600">{client.type === "PJ" ? "Persoană juridică" : "Persoană fizică"}</span>} />
              <div className="flex items-center gap-3">
                <Avatar name={client.name} size={42} color="bg-navy-800" />
                <div className="min-w-0">
                  <p className="truncate text-[14.5px] font-bold">{client.name}</p>
                  <p className="text-[12.5px] text-muted">{client.idno ? `IDNO ${client.idno} · ` : ""}{client.orders} comenzi</p>
                </div>
              </div>
              <ul className="mt-4 space-y-2.5 text-[13px]">
                <li className="flex items-center gap-2.5"><UserRound className="h-4 w-4 text-subtle" />{client.contact}</li>
                <li className="flex items-center gap-2.5"><Phone className="h-4 w-4 text-subtle" /><a href={`tel:${client.phone.replace(/\s/g, "")}`} className="font-semibold text-cyan">{client.phone}</a></li>
                {client.email && <li className="flex items-center gap-2.5"><Mail className="h-4 w-4 text-subtle" />{client.email}</li>}
                <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 text-subtle" />{order.delivery === "livrare" ? `Livrare: ${client.city}` : "Ridicare din sediu"}</li>
              </ul>
              <div className="mt-4 grid grid-cols-2 gap-2">
                <a href={`tel:${client.phone.replace(/\s/g, "")}`} className="btn btn-secondary btn-sm"><Phone className="h-3.5 w-3.5" /> Sună</a>
                <button className="btn btn-secondary btn-sm" onClick={() => ui.toast("Email trimis clientului", { text: "Confirmare status comandă" })}><Mail className="h-3.5 w-3.5" /> Email</button>
              </div>
            </Card>

            <Card>
              <CardHeader icon={FileText} title="Date comandă" />
              <div className="space-y-3.5">
                <label className="block">
                  <span className="label">Responsabil</span>
                  <select className="input" value={owner} onChange={(e) => setOwner(e.target.value)} disabled={closed}>
                    {USERS.map((u) => <option key={u.id} value={u.id}>{u.name} — {u.role}</option>)}
                  </select>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block"><span className="label">Termen</span><input type="date" className="input" defaultValue="2026-12-05" disabled={closed} /></label>
                  <label className="block"><span className="label">Predare</span>
                    <select className="input" defaultValue={order.delivery} disabled={closed}><option value="ridicare">Ridicare</option><option value="livrare">Livrare curier</option></select>
                  </label>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <label className="block"><span className="label">Plată</span>
                    <select className="input" defaultValue="avans" disabled={closed}><option value="avans">Avans 50%</option><option>Integral</option><option>La livrare</option><option>OP 15 zile</option></select>
                  </label>
                  <label className="block"><span className="label">Document</span>
                    <select className="input" defaultValue="factura" disabled={closed}><option value="factura">Factură</option><option>Bon fiscal</option><option>Proformă</option></select>
                  </label>
                </div>
              </div>
            </Card>

            <Card>
              <CardHeader icon={History} title="Istoric" sub="Toate modificările comenzii" />
              <ol className="relative space-y-4 pl-6 before:absolute before:top-1 before:bottom-1 before:left-[7px] before:w-0.5 before:rounded before:bg-line">
                {[
                  { t: "Status schimbat în „În lucru”", d: "03 dec., 10:12 · Ion Macovei", c: "bg-amber-400" },
                  { t: "Consum materiale înregistrat (4 articole)", d: "03 dec., 10:12 · Ion Macovei", c: "bg-violet-500" },
                  { t: "Bun de tipar încărcat", d: "03 dec., 10:02 · Mihai Stratan", c: "bg-cyan" },
                  { t: "Avans încasat 300,00 MDL (card)", d: "03 dec., 09:30 · Diana Cojocaru", c: "bg-emerald-500" },
                  { t: "Comandă creată", d: "03 dec., 09:14 · Diana Cojocaru", c: "bg-navy-800" },
                ].map((e) => (
                  <li key={e.t} className="relative">
                    <span className={clsx("absolute top-1 -left-6 h-4 w-4 rounded-full ring-4 ring-white", e.c)} />
                    <p className="text-[13px] font-semibold">{e.t}</p>
                    <p className="text-[11.5px] text-muted">{e.d}</p>
                  </li>
                ))}
              </ol>
            </Card>
          </div>
        </div>
      </PageContainer>

      {/* mobile action bar */}
      <div className="fixed inset-x-0 bottom-[calc(68px+env(safe-area-inset-bottom))] z-40 flex gap-2 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <button className="btn btn-dark flex-1" disabled={closed} onClick={() => changeStatus(STATUS_FLOW[Math.min(idx + 1, 3)]!)}>
          Status: {ORDER_STATUS[STATUS_FLOW[Math.min(idx + 1, 3)]!].label}
        </button>
        <button className="btn btn-primary flex-1" onClick={() => ui.toast("Modificările au fost salvate")}>
          <Save className="h-4 w-4" /> Salvează
        </button>
      </div>
    </>
  );
}

function Row({ k, v, muted }: { k: string; v: string; muted?: boolean }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-white/60">{k}</dt>
      <dd className={clsx("font-semibold num", muted && "text-white/80")}>{v}</dd>
    </div>
  );
}

