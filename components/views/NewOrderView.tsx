"use client";

import clsx from "clsx";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ClipboardList,
  FileText,
  Layers,
  Plus,
  Search,
  ShoppingBag,
  Store,
  Trash2,
  Truck,
  Upload,
  UserPlus,
  UserRound,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { CLIENTS, SERVICES, SERVICE_CATEGORIES, USERS, type Service } from "@/lib/data";
import { amount, mdl } from "@/lib/format";
import { PRIORITY, type Priority } from "@/lib/status";
import { Avatar, Card, Field, Segmented, ServiceIcon } from "@/components/ui/primitives";
import { useUI } from "@/components/ui/ui-context";
import { QtyStepper } from "@/components/modals/order-modals";
import { PageContainer, SubNav } from "@/components/shell/Page";

type Line = { key: number; service: Service; qty: number; price: number; note: string };
const STEPS = [
  { n: 1, label: "Date client", sub: "Cine comandă", icon: UserRound },
  { n: 2, label: "Servicii / produse", sub: "Ce se produce", icon: Layers },
  { n: 3, label: "Detalii", sub: "Termen și fișiere", icon: ClipboardList },
  { n: 4, label: "Confirmare", sub: "Verifică și salvează", icon: CheckCircle2 },
];
let k = 0;

export function NewOrderView() {
  const ui = useUI();
  const router = useRouter();
  const [step, setStep] = useState(1);

  // 1 — client
  const [mode, setMode] = useState<"existent" | "nou">("existent");
  const [clientQ, setClientQ] = useState("");
  const [clientId, setClientId] = useState("c1");
  const [newName, setNewName] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [delivery, setDelivery] = useState<"ridicare" | "livrare">("livrare");
  const [address, setAddress] = useState("Chișinău, bd. Dacia 45, ap. 12");

  // 2 — servicii
  const [svcQ, setSvcQ] = useState("");
  const [cat, setCat] = useState("Toate");
  const [lines, setLines] = useState<Line[]>([{ key: ++k, service: SERVICES[0]!, qty: 5, price: 120, note: "Sublimare, design personalizat" }]);

  // 3 — detalii
  const [notes, setNotes] = useState("");
  const [deadline, setDeadline] = useState("2026-12-07");
  const [priority, setPriority] = useState<Priority>("normala");
  const [owner, setOwner] = useState("u2");
  const [files, setFiles] = useState<string[]>(["design-cana-v1.png"]);

  // 4 — confirmare
  const [discountType, setDiscountType] = useState<"pct" | "val">("pct");
  const [discount, setDiscount] = useState("0");
  const [advance, setAdvance] = useState("300");

  const client = CLIENTS.find((c) => c.id === clientId)!;
  const clientName = mode === "existent" ? client.name : newName || "Client nou";
  const clientPhone = mode === "existent" ? client.phone : newPhone;
  const subtotal = lines.reduce((s, l) => s + l.qty * l.price, 0);
  const d = Number(discount.replace(",", ".")) || 0;
  const discountVal = discountType === "pct" ? (subtotal * d) / 100 : d;
  const total = Math.max(0, subtotal - discountVal);
  const estCost = lines.reduce((s, l) => s + l.qty * l.service.cost, 0);

  const results = useMemo(
    () => SERVICES.filter((s) => s.active && (cat === "Toate" || s.category === cat) && (!svcQ || s.name.toLowerCase().includes(svcQ.toLowerCase()))),
    [svcQ, cat],
  );
  const clients = CLIENTS.filter((c) => !clientQ || `${c.name} ${c.phone}`.toLowerCase().includes(clientQ.toLowerCase()));

  const canNext = step === 1 ? (mode === "existent" ? !!clientId : newName.length > 1 && newPhone.length > 5) : step === 2 ? lines.length > 0 : true;
  const save = () => {
    ui.toast("Comanda #00129 a fost salvată", { text: `${clientName} · ${mdl(total)}` });
    router.push("/comenzi/00128");
  };

  return (
    <>
      <SubNav section="Comenzi" icon={ShoppingBag} crumbs={[{ label: "Listă", href: "/comenzi" }, { label: "Comandă nouă" }]} right={<span className="text-[12px] text-muted">Ciornă salvată automat</span>} />
      <PageContainer className="pb-40 lg:pb-10">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <p className="text-[12px] font-semibold text-muted">Comanda #00129 · ciornă</p>
            <h1 className="text-[22px] font-extrabold tracking-[-0.025em] sm:text-[26px]">Comandă nouă</h1>
          </div>
          <button className="btn btn-ghost" onClick={() => router.push("/comenzi")}><X className="h-4 w-4" /> Renunță</button>
        </div>

        {/* stepper */}
        <div className="card mb-5 p-2">
          <ol className="grid grid-cols-4 gap-1">
            {STEPS.map((s) => {
              const done = s.n < step, cur = s.n === step;
              return (
                <li key={s.n}>
                  <button type="button" onClick={() => s.n < step && setStep(s.n)} className={clsx("flex w-full items-center gap-3 rounded-xl px-2 py-2.5 text-left transition sm:px-3", cur ? "bg-navy-950 text-white" : done ? "hover:bg-navy-50" : "cursor-default")}>
                    <span className={clsx("flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[13px] font-bold", cur ? "bg-sun-400 text-navy-950" : done ? "bg-emerald-500 text-white" : "bg-navy-100 text-navy-500")}>
                      {done ? <Check className="h-4 w-4" strokeWidth={3} /> : s.n}
                    </span>
                    <span className="hidden min-w-0 md:block">
                      <span className="block truncate text-[13px] font-bold">{s.label}</span>
                      <span className={clsx("block truncate text-[11.5px]", cur ? "text-white/60" : "text-muted")}>{s.sub}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div>
            {step === 1 && (
              <Card>
                <SectionTitle n={1} title="Date client" sub="Alege un client existent sau adaugă unul nou." />
                <Segmented value={mode} onChange={setMode} options={[{ value: "existent", label: <><UserRound className="h-4 w-4" /> Client existent</> }, { value: "nou", label: <><UserPlus className="h-4 w-4" /> Client nou</> }]} />
                {mode === "existent" ? (
                  <div className="mt-5">
                    <div className="relative">
                      <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle" />
                      <input className="input pl-10" placeholder="Caută după nume, telefon sau IDNO…" value={clientQ} onChange={(e) => setClientQ(e.target.value)} />
                    </div>
                    <div className="mt-3 grid max-h-[340px] gap-2 overflow-y-auto sm:grid-cols-2">
                      {clients.map((c) => (
                        <button key={c.id} type="button" onClick={() => setClientId(c.id)} className={clsx("flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition", clientId === c.id ? "border-navy-900 bg-navy-50/60 ring-2 ring-navy-900/10" : "border-line hover:border-navy-300")}>
                          <Avatar name={c.name} size={34} color={c.type === "PJ" ? "bg-navy-800" : "bg-cyan"} />
                          <span className="min-w-0 flex-1">
                            <span className="flex items-center gap-1.5 truncate text-[13px] font-semibold">{c.type === "PJ" && <Building2 className="h-3.5 w-3.5 text-muted" />}{c.name}</span>
                            <span className="block text-[11.5px] text-muted">{c.phone} · {c.orders} comenzi</span>
                          </span>
                          {clientId === c.id && <CheckCircle2 className="h-5 w-5 text-emerald-600" />}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <Field label="Nume Prenume" required className="sm:col-span-2"><input className="input" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Ex: Maria Rusu" /></Field>
                    <Field label="Telefon" required><input className="input" value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder="+373 6x xxx xxx" inputMode="tel" /></Field>
                    <Field label="Email" hint="Opțional"><input className="input" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="client@mail.md" inputMode="email" /></Field>
                  </div>
                )}
                <div className="mt-6">
                  <span className="label">Ridicare / Livrare</span>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {([["ridicare", Store, "Ridicare din atelier", "Gratuit · str. Ismail 33, Chișinău"], ["livrare", Truck, "Livrare la adresă", "Curier · 40 MDL în Chișinău"]] as const).map(([v, Icon, t, sub]) => (
                      <button key={v} type="button" onClick={() => setDelivery(v)} className={clsx("flex items-center gap-3 rounded-2xl border p-3.5 text-left transition", delivery === v ? "border-navy-900 ring-2 ring-navy-900/10" : "border-line hover:border-navy-300")}>
                        <span className={clsx("flex h-10 w-10 items-center justify-center rounded-xl", delivery === v ? "bg-sun-400 text-navy-950" : "bg-navy-50 text-navy-600")}><Icon className="h-5 w-5" /></span>
                        <span><span className="block text-[13.5px] font-bold">{t}</span><span className="block text-[12px] text-muted">{sub}</span></span>
                      </button>
                    ))}
                  </div>
                  {delivery === "livrare" && (
                    <Field label="Adresă livrare" className="mt-4"><input className="input" value={address} onChange={(e) => setAddress(e.target.value)} /></Field>
                  )}
                </div>
              </Card>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <Card>
                  <SectionTitle n={2} title="Servicii / produse" sub="Caută în catalog sau adaugă un serviciu nou." action={<button className="btn btn-secondary btn-sm" onClick={() => ui.open("service")}><Plus className="h-4 w-4" /> Serviciu nou</button>} />
                  <div className="relative">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle" />
                    <input className="input pl-10" placeholder="Caută serviciu: cană, tricou, tablou…" value={svcQ} onChange={(e) => setSvcQ(e.target.value)} />
                  </div>
                  <div className="scroll-x mt-3 flex gap-2">
                    {["Toate", ...SERVICE_CATEGORIES.map((c) => c.name)].map((c) => (
                      <button key={c} type="button" className={clsx("chip", cat === c && "chip-active")} onClick={() => setCat(c)}>{c}</button>
                    ))}
                  </div>
                  <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
                    {results.map((s) => {
                      const added = lines.some((l) => l.service.id === s.id);
                      return (
                        <button key={s.id} type="button" onClick={() => setLines((ls) => [...ls, { key: ++k, service: s, qty: 1, price: s.price, note: "" }])} className={clsx("group flex items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition hover:border-navy-300", added ? "border-emerald-300 bg-emerald-50/40" : "border-line")}>
                          <ServiceIcon kind={s.kind} size={36} />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[13px] font-semibold">{s.name}</span>
                            <span className="block text-[11.5px] text-muted num">{amount(s.price)} MDL / {s.unit}</span>
                          </span>
                          <span className={clsx("flex h-7 w-7 items-center justify-center rounded-lg transition", added ? "bg-emerald-500 text-white" : "bg-navy-50 text-navy-600 group-hover:bg-sun-400 group-hover:text-navy-950")}>
                            {added ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                          </span>
                        </button>
                      );
                    })}
                    {!results.length && (
                      <div className="rounded-xl border border-dashed border-line-strong p-5 text-center text-[13px] text-muted sm:col-span-2 xl:col-span-3">
                        Nu există „{svcQ}” în catalog.{" "}
                        <button className="font-semibold text-cyan" onClick={() => ui.open("service")}>Adaugă serviciu nou</button>
                      </div>
                    )}
                  </div>
                </Card>
                <Card pad={false} className="overflow-hidden">
                  <div className="flex items-center justify-between px-5 pt-5 sm:px-6">
                    <h3 className="card-title">Produse selectate <span className="ml-1 text-muted">({lines.length})</span></h3>
                    <span className="text-[13px]">Subtotal <b className="num">{mdl(subtotal)}</b></span>
                  </div>
                  <div className="mt-3 divide-y divide-line border-t border-line">
                    {lines.length === 0 && <p className="p-8 text-center text-[13px] text-muted">Adaugă cel puțin un serviciu din catalog.</p>}
                    {lines.map((l) => (
                      <div key={l.key} className="grid items-center gap-3 px-5 py-3.5 sm:grid-cols-[minmax(0,1fr)_auto_120px_110px_36px] sm:px-6">
                        <div className="flex min-w-0 items-center gap-3">
                          <ServiceIcon kind={l.service.kind} size={38} />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-[13.5px] font-semibold">{l.service.name}</p>
                            <input className="mt-0.5 w-full bg-transparent text-[12px] text-muted outline-none placeholder:text-subtle" placeholder="+ specificații (format, culoare, finisaj)" value={l.note} onChange={(e) => setLines((ls) => ls.map((x) => (x.key === l.key ? { ...x, note: e.target.value } : x)))} />
                          </div>
                        </div>
                        <div className="flex items-center gap-2 max-sm:justify-between">
                          <span className="text-[12px] text-muted sm:hidden">Cantitate</span>
                          <QtyStepper value={l.qty} onChange={(q) => setLines((ls) => ls.map((x) => (x.key === l.key ? { ...x, qty: q } : x)))} />
                        </div>
                        <div className="relative max-sm:flex max-sm:items-center max-sm:justify-between">
                          <span className="text-[12px] text-muted sm:hidden">Preț unitar</span>
                          <div className="relative max-sm:w-32">
                            <input className="input h-9 pr-11 text-right num" value={l.price} onChange={(e) => setLines((ls) => ls.map((x) => (x.key === l.key ? { ...x, price: Number(e.target.value.replace(",", ".")) || 0 } : x)))} inputMode="decimal" />
                            <span className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[11px] font-semibold text-muted">MDL</span>
                          </div>
                        </div>
                        <p className="text-right text-[14px] font-bold num max-sm:flex max-sm:justify-between"><span className="text-[12px] font-normal text-muted sm:hidden">Subtotal</span>{amount(l.qty * l.price)}</p>
                        <button className="btn btn-ghost btn-icon h-8 w-8 text-subtle hover:text-rose-600 max-sm:absolute max-sm:right-4" onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))} aria-label="Elimină"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>
            )}

            {step === 3 && (
              <Card>
                <SectionTitle n={3} title="Detalii comandă" sub="Termen, prioritate, responsabil și fișierele clientului." />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Termen de execuție" required><input type="date" className="input" value={deadline} onChange={(e) => setDeadline(e.target.value)} /></Field>
                  <Field label="Responsabil producție">
                    <select className="input" value={owner} onChange={(e) => setOwner(e.target.value)}>{USERS.map((u) => <option key={u.id} value={u.id}>{u.name} — {u.role}</option>)}</select>
                  </Field>
                  <div className="sm:col-span-2">
                    <span className="label">Prioritate</span>
                    <div className="grid grid-cols-3 gap-2">
                      {(["normala", "urgenta", "express"] as Priority[]).map((p) => (
                        <button key={p} type="button" onClick={() => setPriority(p)} className={clsx("rounded-xl border px-3 py-3 text-left transition", priority === p ? "border-navy-900 ring-2 ring-navy-900/10" : "border-line hover:border-navy-300")}>
                          <span className="block text-[13.5px] font-bold">{PRIORITY[p].label}</span>
                          <span className="block text-[11.5px] text-muted">{p === "normala" ? "3–5 zile lucrătoare" : p === "urgenta" ? "24–48 ore · +20%" : "Aceeași zi · +50%"}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                  <Field label="Observații" className="sm:col-span-2"><textarea className="input" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex: Textul pe cană: „Pentru cea mai bună mamă”, font de mână. Ambalare individuală." /></Field>
                </div>
                <div className="mt-5">
                  <span className="label">Fișiere</span>
                  <label className="flex cursor-pointer flex-col items-center rounded-2xl border border-dashed border-line-strong bg-navy-50/50 px-4 py-7 text-center transition hover:border-cyan hover:bg-sky-50/40">
                    <Upload className="h-6 w-6 text-navy-400" />
                    <span className="mt-2 text-[13.5px] font-semibold">Trage fișierele aici sau <span className="text-cyan">alege de pe dispozitiv</span></span>
                    <span className="mt-0.5 text-[12px] text-muted">PDF, AI, PSD, JPG, PNG · max. 200 MB / fișier</span>
                    <input type="file" multiple className="hidden" onChange={(e) => setFiles((f) => [...f, ...Array.from(e.target.files ?? []).map((x) => x.name)])} />
                  </label>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {files.map((f) => (
                      <li key={f} className="flex items-center gap-2 rounded-xl border border-line bg-white py-1.5 pr-1.5 pl-3 text-[12.5px] font-medium">
                        <FileText className="h-4 w-4 text-magenta" />{f}
                        <button className="rounded-md p-1 text-subtle hover:bg-navy-50 hover:text-rose-600" onClick={() => setFiles((x) => x.filter((y) => y !== f))} aria-label="Elimină fișierul"><X className="h-3.5 w-3.5" /></button>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            )}

            {step === 4 && (
              <Card>
                <SectionTitle n={4} title="Confirmare" sub="Verifică datele înainte de salvare." />
                <div className="grid gap-4 sm:grid-cols-2">
                  <Summary title="Client" onEdit={() => setStep(1)}>
                    <p className="font-bold">{clientName}</p>
                    <p className="text-muted">{clientPhone}</p>
                    <p className="text-muted">{delivery === "livrare" ? `Livrare: ${address}` : "Ridicare din atelier"}</p>
                  </Summary>
                  <Summary title="Detalii" onEdit={() => setStep(3)}>
                    <p>Termen: <b>{deadline.split("-").reverse().join(".")}</b></p>
                    <p>Prioritate: <b>{PRIORITY[priority].label}</b></p>
                    <p>Responsabil: <b>{USERS.find((u) => u.id === owner)?.name}</b> · {files.length} fișiere</p>
                  </Summary>
                </div>
                <div className="mt-4 overflow-x-auto rounded-2xl border border-line">
                  <table className="tbl min-w-[480px]">
                    <thead><tr><th>Serviciu</th><th className="text-right">Cant.</th><th className="text-right">Preț</th><th className="text-right">Subtotal</th></tr></thead>
                    <tbody>
                      {lines.map((l) => (
                        <tr key={l.key}>
                          <td><p className="font-semibold">{l.service.name}</p>{l.note && <p className="text-[12px] text-muted">{l.note}</p>}</td>
                          <td className="text-right num">{l.qty} {l.service.unit}</td>
                          <td className="text-right num">{amount(l.price)}</td>
                          <td className="text-right font-semibold num">{amount(l.qty * l.price)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <div>
                    <span className="label">Reducere</span>
                    <div className="flex gap-2">
                      <Segmented value={discountType} onChange={setDiscountType} options={[{ value: "pct", label: "%" }, { value: "val", label: "MDL" }]} />
                      <input className="input text-right num" value={discount} onChange={(e) => setDiscount(e.target.value)} inputMode="decimal" />
                    </div>
                  </div>
                  <Field label="Avans încasat (MDL)"><input className="input text-right num" value={advance} onChange={(e) => setAdvance(e.target.value)} inputMode="decimal" /></Field>
                </div>
              </Card>
            )}
          </div>

          {/* summary */}
          <aside className="lg:sticky lg:top-[136px] lg:self-start">
            <div className="overflow-hidden rounded-2xl bg-navy-950 text-white shadow-raise">
              <div className="border-b border-white/10 p-5">
                <p className="text-[12px] font-semibold tracking-wide text-white/50 uppercase">Sumar comandă</p>
                <p className="mt-1.5 text-[15px] font-bold">{clientName}</p>
                <p className="text-[12.5px] text-white/60">{lines.length} servicii · {delivery === "livrare" ? "livrare" : "ridicare"}</p>
              </div>
              <ul className="max-h-[220px] space-y-2 overflow-y-auto p-5 text-[13px]">
                {lines.map((l) => (
                  <li key={l.key} className="flex justify-between gap-3"><span className="truncate text-white/75">{l.qty} × {l.service.name}</span><span className="shrink-0 font-semibold num">{amount(l.qty * l.price)}</span></li>
                ))}
              </ul>
              <div className="space-y-2 border-t border-white/10 p-5 text-[13px]">
                <div className="flex justify-between text-white/65"><span>Subtotal</span><span className="num">{mdl(subtotal)}</span></div>
                <div className="flex justify-between text-white/65"><span>Reducere</span><span className="num">−{mdl(discountVal)}</span></div>
                <div className="flex justify-between text-white/65"><span>Profit estimat</span><span className="text-emerald-300 num">{mdl(total - estCost)}</span></div>
                <div className="flex items-end justify-between border-t border-white/10 pt-3">
                  <span className="font-semibold">Total comandă</span>
                  <span className="text-[24px] font-extrabold text-sun-400 num">{mdl(total)}</span>
                </div>
              </div>
            </div>
            <div className="mt-4 hidden gap-2 lg:flex">
              <button className="btn btn-secondary flex-1" disabled={step === 1} onClick={() => setStep((s) => s - 1)}><ArrowLeft className="h-4 w-4" /> Înapoi</button>
              {step < 4 ? (
                <button className="btn btn-primary flex-[1.4]" disabled={!canNext} onClick={() => setStep((s) => s + 1)}>Continuă <ArrowRight className="h-4 w-4" /></button>
              ) : (
                <button className="btn btn-primary flex-[1.4]" onClick={save}><CheckCircle2 className="h-4 w-4" /> Salvează comanda</button>
              )}
            </div>
          </aside>
        </div>
      </PageContainer>

      <div className="fixed inset-x-0 bottom-[calc(68px+env(safe-area-inset-bottom))] z-40 flex items-center gap-2 border-t border-line bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
        <button className="btn btn-secondary btn-icon h-11 w-11" disabled={step === 1} onClick={() => setStep((s) => s - 1)} aria-label="Înapoi"><ArrowLeft className="h-4 w-4" /></button>
        <div className="min-w-0 flex-1 text-[12px] leading-tight">
          <span className="text-muted">Pas {step}/4 · Total</span>
          <p className="text-[16px] font-extrabold num">{mdl(total)}</p>
        </div>
        {step < 4 ? (
          <button className="btn btn-primary h-11" disabled={!canNext} onClick={() => setStep((s) => s + 1)}>Continuă <ArrowRight className="h-4 w-4" /></button>
        ) : (
          <button className="btn btn-primary h-11" onClick={save}><CheckCircle2 className="h-4 w-4" /> Salvează</button>
        )}
      </div>
    </>
  );
}

function SectionTitle({ n, title, sub, action }: { n: number; title: string; sub: string; action?: React.ReactNode }) {
  return (
    <div className="mb-5 flex items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sun-400 text-[13px] font-extrabold text-navy-950">{n}</span>
        <div>
          <h2 className="text-[17px] font-bold tracking-[-0.015em]">{title}</h2>
          <p className="text-[13px] text-muted">{sub}</p>
        </div>
      </div>
      {action}
    </div>
  );
}

function Summary({ title, children, onEdit }: { title: string; children: React.ReactNode; onEdit: () => void }) {
  return (
    <div className="rounded-2xl border border-line p-4 text-[13px]">
      <div className="mb-2 flex items-center justify-between">
        <p className="text-[11.5px] font-bold tracking-wide text-subtle uppercase">{title}</p>
        <button className="text-[12px] font-semibold text-cyan" onClick={onEdit}>Modifică</button>
      </div>
      <div className="space-y-0.5">{children}</div>
    </div>
  );
}
