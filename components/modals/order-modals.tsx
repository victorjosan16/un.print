"use client";

import clsx from "clsx";
import {
  ArrowRight,
  Boxes,
  ChevronDown,
  FileDown,
  History,
  Mail,
  MapPin,
  Paperclip,
  UserRound,
  Wallet,
  CheckCircle2,
  ExternalLink,
  FileText,
  Lock,
  Minus,
  Phone,
  Plus,
  Printer,
  Receipt,
  RefreshCcw,
  RotateCcw,
  Search,
  ShoppingBag,
  Trash2,
  UserPlus,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { CLIENTS, SERVICES, USERS, clientByName, orderById, orderExpenses, orderMaterials, orderTotal, serviceById, type Service } from "@/lib/data";
import { amount, mdl } from "@/lib/format";
import { ORDER_STATUS, STATUS_FLOW, type OrderStatus, type Priority } from "@/lib/status";
import { ConfirmModal, Modal } from "@/components/ui/Modal";
import { Avatar, Checkbox, Field, IconTile, KV, Segmented, ServiceIcon, StatusBadge, Tabs } from "@/components/ui/primitives";
import { Dropdown } from "@/components/ui/Dropdown";
import { useUI } from "@/components/ui/ui-context";

type Base = { onClose: () => void };

/* 1 ─ Confirmă schimbarea statusului */
export function ConfirmStatusModal({ onClose, nr = "#00128", from = "in_lucru", to = "finalizata", onDone }: Base & { nr?: string; from?: OrderStatus; to?: OrderStatus; onDone?: (s: OrderStatus) => void }) {
  const ui = useUI();
  const [target, setTarget] = useState<OrderStatus>(to);
  const [notify, setNotify] = useState(true);
  const [consume, setConsume] = useState(true);
  return (
    <Modal
      title="Confirmă schimbarea statusului"
      sub={`Comanda ${nr} va fi mutată în etapa selectată.`}
      icon={RefreshCcw}
      tone="orange"
      size="md"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Anulează</button>
          <button
            className="btn btn-primary"
            onClick={() => {
              onDone?.(target);
              ui.toast("Status actualizat", { text: `${nr} este acum „${ORDER_STATUS[target].label}”.` });
              onClose();
            }}
          >
            Confirmă schimbarea
          </button>
        </>
      }
    >
      <div className="flex items-center justify-center gap-3 rounded-2xl bg-navy-50 p-4">
        <StatusBadge status={from} className="px-3 py-1.5 text-[12.5px]" />
        <ArrowRight className="h-5 w-5 text-navy-400" />
        <StatusBadge status={target} className="px-3 py-1.5 text-[12.5px]" />
      </div>
      <p className="label mt-5">Status nou</p>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {STATUS_FLOW.map((s) => (
          <button
            key={s}
            type="button"
            disabled={s === from}
            onClick={() => setTarget(s)}
            className={clsx(
              "flex flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-[12px] font-semibold transition disabled:opacity-40",
              target === s ? "border-navy-900 bg-white shadow-[0_0_0_3px_rgb(15_27_58/0.08)]" : "border-line hover:border-navy-300",
            )}
          >
            <span className={clsx("h-2.5 w-2.5 rounded-full", ORDER_STATUS[s].dot)} />
            {ORDER_STATUS[s].label}
          </button>
        ))}
      </div>
      <div className="mt-5 space-y-3.5 rounded-2xl border border-line p-4">
        <Checkbox checked={notify} onChange={setNotify} label="Notifică clientul" sub="SMS + email automat cu noul status al comenzii" />
        {target === "finalizata" && (
          <Checkbox checked={consume} onChange={setConsume} label="Scade materialele din stoc" sub="Consumurile înregistrate pe comandă se descarcă din depozit" />
        )}
      </div>
      <Field label="Notă internă (opțional)" className="mt-4">
        <textarea className="input" rows={2} placeholder="Ex: Produse verificate, gata de ambalare" />
      </Field>
    </Modal>
  );
}

/* 3 ─ Comandă nouă (rapidă) */
type Line = { service: Service; qty: number; price: number };

export function NewOrderModal({ onClose }: Base) {
  const ui = useUI();
  const [clientId, setClientId] = useState<string>("c1");
  const [clientQ, setClientQ] = useState("");
  const [svcQ, setSvcQ] = useState("");
  const [lines, setLines] = useState<Line[]>([
    { service: SERVICES[0]!, qty: 5, price: SERVICES[0]!.price },
  ]);
  const [priority, setPriority] = useState<Priority>("normala");
  const [delivery, setDelivery] = useState<"ridicare" | "livrare">("ridicare");
  const client = CLIENTS.find((c) => c.id === clientId);
  const clients = CLIENTS.filter((c) => !clientQ || c.name.toLowerCase().includes(clientQ.toLowerCase())).slice(0, 4);
  const svcResults = useMemo(
    () => SERVICES.filter((s) => s.active && svcQ && s.name.toLowerCase().includes(svcQ.toLowerCase())).slice(0, 5),
    [svcQ],
  );
  const total = lines.reduce((s, l) => s + l.qty * l.price, 0);

  return (
    <Modal
      title="Comandă nouă"
      sub="Înregistrare rapidă. Pentru fișiere și detalii complete folosește formularul complet."
      icon={ShoppingBag}
      tone="yellow"
      size="lg"
      tall
      onClose={onClose}
      footer={
        <>
          <Link href="/comenzi/noua" onClick={onClose} className="btn btn-ghost sm:mr-auto">
            Formular complet <ExternalLink className="h-4 w-4" />
          </Link>
          <button className="btn btn-secondary" onClick={onClose}>Anulează</button>
          <button
            className="btn btn-primary"
            disabled={!lines.length}
            onClick={() => {
              ui.toast("Comanda #00129 a fost creată", { text: `${client?.name ?? "Client"} · ${mdl(total)}` });
              onClose();
            }}
          >
            <CheckCircle2 className="h-4 w-4" /> Salvează comanda
          </button>
        </>
      }
    >
      {/* client */}
      <section>
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-[13px] font-bold tracking-wide text-navy-500 uppercase">1 · Client</h3>
          <button type="button" className="btn btn-ghost btn-sm text-cyan" onClick={() => ui.open("newClient")}>
            <UserPlus className="h-4 w-4" /> Client nou
          </button>
        </div>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle" />
          <input className="input pl-10" placeholder="Caută client după nume sau telefon…" value={clientQ} onChange={(e) => setClientQ(e.target.value)} />
        </div>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {clients.map((c) => (
            <button
              type="button"
              key={c.id}
              onClick={() => setClientId(c.id)}
              className={clsx("flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition", clientId === c.id ? "border-navy-900 bg-navy-50/60 ring-2 ring-navy-900/10" : "border-line hover:border-navy-300")}
            >
              <Avatar name={c.name} size={32} color={c.type === "PJ" ? "bg-navy-800" : "bg-cyan"} />
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-semibold">{c.name}</span>
                <span className="block text-[11.5px] text-muted">{c.phone} · {c.orders} comenzi</span>
              </span>
              {clientId === c.id && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
            </button>
          ))}
        </div>
      </section>

      {/* services */}
      <section className="mt-6">
        <h3 className="mb-2.5 text-[13px] font-bold tracking-wide text-navy-500 uppercase">2 · Servicii / produse</h3>
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle" />
          <input className="input pl-10" placeholder="Adaugă serviciu: căni, tricouri, tipar A4…" value={svcQ} onChange={(e) => setSvcQ(e.target.value)} />
          {svcResults.length > 0 && (
            <div className="absolute inset-x-0 top-full z-10 mt-1.5 rounded-xl border border-line bg-white p-1.5 shadow-raise">
              {svcResults.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setLines((l) => [...l, { service: s, qty: 1, price: s.price }]);
                    setSvcQ("");
                  }}
                  className="flex w-full items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-navy-50"
                >
                  <ServiceIcon kind={s.kind} size={30} />
                  <span className="flex-1 text-[13px] font-medium">{s.name}</span>
                  <span className="text-[12px] text-muted num">{amount(s.price)} MDL/{s.unit}</span>
                  <Plus className="h-4 w-4 text-cyan" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="mt-3 divide-y divide-line rounded-2xl border border-line">
          {lines.length === 0 && <p className="p-5 text-center text-[13px] text-muted">Niciun serviciu adăugat încă.</p>}
          {lines.map((l, i) => (
            <div key={i} className="flex flex-wrap items-center gap-3 p-3">
              <ServiceIcon kind={l.service.kind} size={34} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold">{l.service.name}</p>
                <p className="text-[11.5px] text-muted num">{amount(l.price)} MDL / {l.service.unit}</p>
              </div>
              <QtyStepper value={l.qty} onChange={(q) => setLines((ls) => ls.map((x, j) => (j === i ? { ...x, qty: q } : x)))} />
              <span className="w-24 text-right text-[13.5px] font-bold num">{amount(l.qty * l.price)}</span>
              <button type="button" className="btn btn-ghost btn-icon h-8 w-8 text-subtle hover:text-rose-600" onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} aria-label="Elimină">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* details */}
      <section className="mt-6 grid gap-4 sm:grid-cols-3">
        <Field label="Termen">
          <input type="date" className="input" defaultValue="2026-12-07" />
        </Field>
        <div>
          <span className="label">Prioritate</span>
          <Segmented value={priority} onChange={setPriority} size="sm" className="w-full" options={[{ value: "normala", label: "Normală" }, { value: "urgenta", label: "Urgentă" }, { value: "express", label: "Express" }]} />
        </div>
        <div>
          <span className="label">Predare</span>
          <Segmented value={delivery} onChange={setDelivery} size="sm" className="w-full" options={[{ value: "ridicare", label: "Ridicare" }, { value: "livrare", label: "Livrare" }]} />
        </div>
      </section>

      <div className="mt-6 flex items-center justify-between rounded-2xl bg-navy-950 px-5 py-4 text-white">
        <div>
          <p className="text-[12px] text-white/60">Total comandă (TVA inclus)</p>
          <p className="text-[24px] font-extrabold tracking-tight num">{mdl(total)}</p>
        </div>
        <div className="text-right text-[12px] text-white/60">
          {lines.length} {lines.length === 1 ? "serviciu" : "servicii"}
          <br />
          {client?.name}
        </div>
      </div>
    </Modal>
  );
}

export function QtyStepper({ value, onChange, step = 1 }: { value: number; onChange: (v: number) => void; step?: number }) {
  return (
    <div className="inline-flex h-9 items-center rounded-xl border border-line-strong bg-white">
      <button type="button" className="flex h-full w-8 items-center justify-center text-muted hover:text-ink" onClick={() => onChange(Math.max(1, value - step))} aria-label="Scade">
        <Minus className="h-3.5 w-3.5" />
      </button>
      <input
        value={value}
        onChange={(e) => onChange(Math.max(0, Number(e.target.value.replace(/\D/g, "")) || 0))}
        className="h-full w-16 border-x border-line bg-transparent text-center text-[13px] font-semibold outline-none num"
        inputMode="numeric"
      />
      <button type="button" className="flex h-full w-8 items-center justify-center text-muted hover:text-ink" onClick={() => onChange(value + step)} aria-label="Crește">
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/* 4 ─ Detalii comandă (popup cu tab-uri) */
type DTab = "general" | "materiale" | "cheltuieli" | "plati" | "fisiere" | "istoric";

export function OrderDetailsModal({ onClose, id = "00128" }: Base & { id?: string }) {
  const ui = useUI();
  const o = orderById(id)!;
  const [tab, setTab] = useState<DTab>("general");
  const [status, setStatus] = useState<OrderStatus>(o.status);
  const [owner, setOwner] = useState(o.owner);
  const client = clientByName(o.client);
  const total = orderTotal(o);
  const mats = orderMaterials(o);
  const exps = orderExpenses(o);
  const matCost = mats.reduce((s, m) => s + m.qty * m.material.price, 0);
  const expCost = exps.reduce((s, e) => s + e.amount, 0);
  const cost = matCost + expCost;
  const profit = total - cost;
  const paid = o.paid ? total : total / 2;
  const tabs = [
    { value: "general" as const, label: "General", icon: FileText },
    { value: "materiale" as const, label: "Materiale", icon: Boxes, count: mats.length },
    { value: "cheltuieli" as const, label: "Cheltuieli", icon: Receipt, count: exps.length },
    { value: "plati" as const, label: "Plăți", icon: Wallet },
    { value: "fisiere" as const, label: "Fișiere", icon: Paperclip, count: 2 },
    { value: "istoric" as const, label: "Istoric", icon: History },
  ];
  return (
    <Modal
      title={<span className="flex flex-wrap items-center gap-2.5">Detalii comandă {o.nr} <StatusBadge status={status} /></span>}
      sub={`${o.client} · creată ${o.date} · termen ${o.deadline}`}
      icon={ShoppingBag}
      tone="sky"
      size="xl"
      tall
      onClose={onClose}
      bodyClassName="!pt-0"
      footer={
        <>
          <button className="btn btn-secondary" onClick={() => ui.toast("Fișa comenzii trimisă la imprimantă", { tone: "info" })}><Printer className="h-4 w-4" /> Tipărește fișa</button>
          <button className="btn btn-secondary sm:mr-auto" onClick={() => ui.toast(`comanda-${o.id}.pdf descărcat`)}><FileDown className="h-4 w-4" /> Descarcă PDF</button>
          <Link href={`/comenzi/${o.id}`} onClick={onClose} className="btn btn-ghost">Pagina completă <ExternalLink className="h-4 w-4" /></Link>
          <button className="btn btn-secondary" onClick={() => ui.toast("Modificările au fost salvate")}>Salvează</button>
          <Dropdown
            align="right"
            width={220}
            className="max-sm:w-full [&>button]:max-sm:w-full"
            trigger={({ toggle }) => (
              <button className="btn btn-primary max-sm:h-11" onClick={toggle} disabled={status === "inchisa"}>
                Actualizează status <ChevronDown className="h-4 w-4" />
              </button>
            )}
            items={[{ heading: "Status nou" }, ...STATUS_FLOW.filter((x) => x !== status).map((x) => ({ label: ORDER_STATUS[x].label, onClick: () => ui.open("confirmStatus", { nr: o.nr, from: status, to: x, onDone: setStatus }) }))]}
          />
        </>
      }
    >
      <div className="sticky top-0 z-[2] -mx-5 mb-5 border-b border-line bg-white px-3 sm:-mx-7 sm:px-5">
        <Tabs value={tab} onChange={setTab} tabs={tabs} />
      </div>

      {tab === "general" && (
        <div className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-line p-4">
              <p className="text-[13px] font-bold">Date comandă</p>
              <div className="mt-2 divide-y divide-line">
                <KV k="Nr. comandă" v={o.nr} />
                <KV k="Data creare" v={`${o.date}, 10:24`} />
                <KV k="Termen" v={`${o.deadline} 2026`} />
                <KV k="Predare" v={o.delivery === "livrare" ? "Livrare curier" : "Ridicare din atelier"} />
                <KV k="Status" v={<StatusBadge status={status} />} />
              </div>
            </div>
            <div className="rounded-2xl border border-line p-4">
              <p className="text-[13px] font-bold">Date client</p>
              <div className="mt-3 space-y-2.5 text-[13px]">
                <p className="flex items-center gap-2.5"><UserRound className="h-4 w-4 text-subtle" /><b>{o.client}</b></p>
                <p className="flex items-center gap-2.5"><Phone className="h-4 w-4 text-subtle" /><a className="font-semibold text-cyan" href={`tel:${o.phone.replace(/\s/g, "")}`}>{o.phone}</a></p>
                {client?.email && <p className="flex items-center gap-2.5"><Mail className="h-4 w-4 text-subtle" />{client.email}</p>}
                <p className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 text-subtle" />{client?.city ?? "Chișinău"}</p>
              </div>
            </div>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-line">
            <table className="tbl min-w-[480px]">
              <thead><tr><th>#</th><th>Serviciu / produs</th><th className="text-right">Cant.</th><th className="text-right">Preț unitar</th><th className="text-right">Valoare</th></tr></thead>
              <tbody>
                {o.items.map((i, k) => (
                  <tr key={i.label}>
                    <td className="text-muted">{k + 1}</td>
                    <td>
                      <span className="flex items-center gap-2.5">
                        <ServiceIcon kind={serviceById(i.serviceId)?.kind ?? "flyer"} size={30} />
                        <span><span className="block font-semibold">{i.label}</span>{i.note && <span className="block text-[11.5px] text-muted">{i.note}</span>}</span>
                      </span>
                    </td>
                    <td className="text-right whitespace-nowrap num">{i.qty.toLocaleString("ro-RO")} {i.unit}</td>
                    <td className="text-right num">{amount(i.price)} MDL</td>
                    <td className="text-right font-semibold num">{amount(i.qty * i.price)} MDL</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid gap-4 sm:grid-cols-[1.2fr_1fr]">
            <div className="overflow-hidden rounded-2xl border border-line">
              <p className="border-b border-line bg-navy-50/60 px-4 py-2.5 text-[13px] font-bold">Rezultatul financiar al comenzii</p>
              <div className="divide-y divide-line px-4">
                <KV k="Valoare comandă (vânzare)" v={mdl(total)} />
                <KV k="Cost materiale consumate" v={mdl(matCost)} />
                <KV k="Cheltuieli suplimentare" v={mdl(expCost)} />
                <KV k="Cost total de producție" v={mdl(cost)} />
              </div>
              <div className="flex items-center justify-between bg-emerald-50 px-4 py-3">
                <span className="text-[14px] font-bold text-emerald-800">Profit comandă</span>
                <span className="text-[17px] font-extrabold text-emerald-700 num">{mdl(profit)}</span>
              </div>
              <div className="flex justify-between px-4 py-2.5 text-[13px]"><span className="text-muted">Marjă profit</span><b className="text-emerald-700 num">{((profit / total) * 100).toFixed(2).replace(".", ",")}%</b></div>
            </div>
            <div className="space-y-4">
              <div className="rounded-2xl border border-line p-4">
                <p className="text-[13px] font-bold">Notițe / observații</p>
                <textarea className="input mt-2" rows={3} defaultValue={"Design aprobat de client.\nLivrare prin curier."} />
              </div>
              <label className="block rounded-2xl border border-line p-4">
                <span className="label">Responsabil</span>
                <select className="input" value={owner} onChange={(e) => setOwner(e.target.value)}>
                  {USERS.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
                </select>
              </label>
            </div>
          </div>
        </div>
      )}

      {tab === "materiale" && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[13px] text-muted">Materiale rezervate din depozit pentru această comandă.</p>
            <button className="btn btn-secondary btn-sm" onClick={() => ui.open("addFromStock", { nr: o.nr })}><Plus className="h-4 w-4" /> Din depozit</button>
          </div>
          <div className="overflow-x-auto rounded-2xl border border-line">
            <table className="tbl min-w-[480px]">
              <thead><tr><th>Material</th><th className="text-right">Cantitate</th><th className="text-right">Cost unitar</th><th className="text-right">Total</th></tr></thead>
              <tbody>
                {mats.map((m) => (
                  <tr key={m.material.id}>
                    <td><p className="font-semibold">{m.material.name}</p><p className="text-[11.5px] text-muted">{m.material.code}</p></td>
                    <td className="text-right num">{m.qty.toLocaleString("ro-RO")} {m.material.unit}</td>
                    <td className="text-right num">{amount(m.material.price)} MDL</td>
                    <td className="text-right font-semibold num">{amount(m.qty * m.material.price)} MDL</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-right text-[13px]">Total materiale: <b className="num">{mdl(matCost)}</b></p>
        </div>
      )}

      {tab === "cheltuieli" && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <p className="text-[13px] text-muted">Costuri directe care nu provin din depozit.</p>
            <button className="btn btn-secondary btn-sm" onClick={() => ui.open("addExpense", { nr: o.nr })}><Plus className="h-4 w-4" /> Cheltuială</button>
          </div>
          <ul className="divide-y divide-line rounded-2xl border border-line">
            {exps.map((e) => (
              <li key={e.name} className="flex items-center gap-3 px-4 py-3">
                <IconTile icon={Receipt} tone="pink" size={34} />
                <div className="flex-1"><p className="text-[13px] font-semibold">{e.name}</p><p className="text-[12px] text-muted">{e.type}</p></div>
                <b className="text-[13.5px] num">{mdl(e.amount)}</b>
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === "plati" && (
        <div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label="Total de plată" value={mdl(total)} />
            <Stat label="Încasat" value={mdl(paid)} tone="green" />
            <Stat label="Rest de plată" value={mdl(total - paid)} />
          </div>
          <ul className="mt-4 divide-y divide-line rounded-2xl border border-line">
            <li className="flex items-center gap-3 px-4 py-3">
              <IconTile icon={Wallet} tone="green" size={34} />
              <div className="flex-1"><p className="text-[13px] font-semibold">{o.paid ? "Plată integrală" : "Avans 50%"} · card</p><p className="text-[12px] text-muted">{o.date}, 10:30 · Diana Cojocaru</p></div>
              <b className="text-[13.5px] text-emerald-700 num">+{mdl(paid)}</b>
            </li>
          </ul>
          {total - paid > 0 && (
            <button className="btn btn-dark mt-4" onClick={() => ui.toast("Plată înregistrată", { text: mdl(total - paid) })}><Plus className="h-4 w-4" /> Înregistrează plata restului</button>
          )}
        </div>
      )}

      {tab === "fisiere" && (
        <ul className="space-y-2">
          {["design-aprobat-v2.pdf · 2,4 MB", "fotografie-client.jpg · 3,1 MB"].map((f) => (
            <li key={f} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2.5">
              <IconTile icon={FileText} tone="red" size={34} />
              <span className="flex-1 text-[13px] font-semibold">{f}</span>
              <button className="btn btn-ghost btn-icon h-8 w-8" onClick={() => ui.toast("Fișier descărcat")} aria-label="Descarcă"><FileDown className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}

      {tab === "istoric" && (
        <ol className="relative space-y-4 pl-6 before:absolute before:top-1 before:bottom-1 before:left-[7px] before:w-0.5 before:bg-line">
          {[
            ["Status schimbat în „În lucru”", `${o.date}, 11:02 · Ion Macovei`, "bg-amber-400"],
            ["Materiale descărcate din depozit", `${o.date}, 11:02 · Ion Macovei`, "bg-violet-500"],
            ["Design aprobat de client", `${o.date}, 10:50 · Mihai Stratan`, "bg-cyan"],
            ["Comandă creată", `${o.date}, 10:24 · Diana Cojocaru`, "bg-navy-800"],
          ].map(([t, d, c]) => (
            <li key={t} className="relative">
              <span className={clsx("absolute top-1 -left-6 h-4 w-4 rounded-full ring-4 ring-white", c)} />
              <p className="text-[13px] font-semibold">{t}</p>
              <p className="text-[11.5px] text-muted">{d}</p>
            </li>
          ))}
        </ol>
      )}
    </Modal>
  );
}

function Stat({ label, value, tone }: { label: string; value: string; tone?: "green" }) {
  return (
    <div className={clsx("rounded-2xl p-4", tone === "green" ? "bg-emerald-50" : "bg-navy-50")}>
      <p className="text-[12px] font-semibold text-muted">{label}</p>
      <p className={clsx("mt-1 text-[17px] font-extrabold num", tone === "green" && "text-emerald-700")}>{value}</p>
    </div>
  );
}

/* 5 ─ Adaugă cheltuială suplimentară */
export function AddExpenseModal({ onClose, nr = "#00128", onAdd }: Base & { nr?: string; onAdd?: (e: { name: string; amount: number; type: string }) => void }) {
  const ui = useUI();
  const [type, setType] = useState("Transport / curier");
  const [desc, setDesc] = useState("Livrare curier – Chișinău");
  const [val, setVal] = useState("40");
  const [vat, setVat] = useState(true);
  const [include, setInclude] = useState(true);
  const types = ["Transport / curier", "Manoperă externă", "Design grafic", "Finisare externă", "Ambalare", "Altele"];
  const num = Number(val.replace(",", ".")) || 0;
  return (
    <Modal
      title="Adaugă cheltuială suplimentară"
      sub={`Costuri care nu provin din depozit, atribuite comenzii ${nr}.`}
      icon={Receipt}
      tone="pink"
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Anulează</button>
          <button
            className="btn btn-primary"
            disabled={!num}
            onClick={() => {
              onAdd?.({ name: desc || type, amount: num, type });
              ui.toast("Cheltuială adăugată", { text: `${type} · ${mdl(num)}` });
              onClose();
            }}
          >
            <Plus className="h-4 w-4" /> Adaugă cheltuiala
          </button>
        </>
      }
    >
      <span className="label">Tip cheltuială</span>
      <div className="flex flex-wrap gap-2">
        {types.map((t) => (
          <button key={t} type="button" onClick={() => setType(t)} className={clsx("chip", type === t && "chip-active")}>
            {t}
          </button>
        ))}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Descriere" className="sm:col-span-2" required>
          <input className="input" value={desc} onChange={(e) => setDesc(e.target.value)} />
        </Field>
        <Field label="Sumă (MDL)" required>
          <div className="relative">
            <input className="input pr-12 text-right font-semibold num" value={val} onChange={(e) => setVal(e.target.value)} inputMode="decimal" />
            <span className="absolute top-1/2 right-3.5 -translate-y-1/2 text-[12.5px] font-semibold text-muted">MDL</span>
          </div>
        </Field>
        <Field label="Data">
          <input type="date" className="input" defaultValue="2026-12-03" />
        </Field>
        <Field label="Furnizor / prestator" className="sm:col-span-2">
          <input className="input" defaultValue="Nova Poshta Moldova" />
        </Field>
      </div>
      <div className="mt-4 rounded-2xl border border-dashed border-line-strong bg-navy-50/50 p-4 text-center text-[13px] text-muted">
        <Receipt className="mx-auto mb-1.5 h-5 w-5 text-navy-400" />
        Atașează bon / factură <span className="font-semibold text-cyan">alege fișier</span> · PDF, JPG
      </div>
      <div className="mt-4 space-y-3">
        <Checkbox checked={vat} onChange={setVat} label="Suma include TVA" />
        <Checkbox checked={include} onChange={setInclude} label="Include în calculul profitului direct" sub="Recomandat pentru costuri atribuibile strict acestei comenzi" />
      </div>
    </Modal>
  );
}

/* 11 ─ Confirmă închiderea comenzii */
export function CloseOrderModal({ onClose, nr = "#00128", total = 600, profit = 345, onDone }: Base & { nr?: string; total?: number; profit?: number; onDone?: () => void }) {
  const ui = useUI();
  const [paid, setPaid] = useState(true);
  const [archive, setArchive] = useState(true);
  return (
    <ConfirmModal
      icon={Lock}
      tone="green"
      title={`Închizi comanda ${nr}?`}
      text="După închidere, comanda devine doar pentru citire și intră în rapoartele financiare ale lunii."
      confirmLabel="Închide comanda"
      confirmClass="btn-success"
      confirmDisabled={!paid}
      onClose={onClose}
      onConfirm={() => {
        onDone?.();
        ui.toast(`Comanda ${nr} a fost închisă`, { text: "Mutată în Arhivă." });
        onClose();
      }}
    >
      <div className="rounded-2xl bg-navy-50 px-4 py-1">
        <KV k="Valoare comandă" v={mdl(total)} />
        <KV k="Încasat" v={<span className="text-emerald-700">{mdl(paid ? total : 0)}</span>} className="border-t border-line" />
        <KV k="Profit direct" v={<span className="text-emerald-700">{mdl(profit)}</span>} className="border-t border-line" />
      </div>
      <div className="mt-4 space-y-3">
        <Checkbox checked={paid} onChange={setPaid} label="Comanda a fost achitată integral" sub="Obligatoriu pentru închidere" />
        <Checkbox checked={archive} onChange={setArchive} label="Arhivează fișierele clientului" sub="Fișierele rămân disponibile 12 luni" />
      </div>
    </ConfirmModal>
  );
}

/* 12 ─ Redeschidere comandă */
export function ReopenOrderModal({ onClose, nr = "#00118", onDone }: Base & { nr?: string; onDone?: (s: OrderStatus) => void }) {
  const ui = useUI();
  const [reason, setReason] = useState("Reclamație client / refacere");
  const [status, setStatus] = useState<OrderStatus>("in_lucru");
  return (
    <ConfirmModal
      icon={RotateCcw}
      tone="violet"
      title={`Redeschizi comanda ${nr}?`}
      text="Comanda va putea fi editată din nou. Modificarea se înregistrează în istoric cu motivul indicat."
      confirmLabel="Redeschide comanda"
      confirmClass="btn-dark"
      onClose={onClose}
      onConfirm={() => {
        onDone?.(status);
        ui.toast(`Comanda ${nr} a fost redeschisă`, { text: `Status: ${ORDER_STATUS[status].label}` });
        onClose();
      }}
    >
      <Field label="Motivul redeschiderii" required>
        <select className="input" value={reason} onChange={(e) => setReason(e.target.value)}>
          <option>Reclamație client / refacere</option>
          <option>Produse suplimentare pe aceeași comandă</option>
          <option>Corectură date facturare</option>
          <option>Închisă din greșeală</option>
        </select>
      </Field>
      <div className="mt-4">
        <span className="label">Revine în statusul</span>
        <Segmented value={status} onChange={setStatus} className="w-full" options={[{ value: "noua", label: "Nouă" }, { value: "in_lucru", label: "În lucru" }, { value: "finalizata", label: "Finalizată" }]} />
      </div>
      <Field label="Detalii" className="mt-4">
        <textarea className="input" rows={2} placeholder="Ex: 200 buc. tăiate greșit, se reimprimă" />
      </Field>
    </ConfirmModal>
  );
}
