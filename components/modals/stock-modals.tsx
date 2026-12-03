"use client";

import clsx from "clsx";
import { AlertTriangle, Boxes, CheckCircle2, PackagePlus, Plus, Search, Trash2, Truck } from "lucide-react";
import { useMemo, useState } from "react";
import { MATERIALS, MATERIAL_CATEGORIES, SUPPLIERS, stockStatus, type Material } from "@/lib/data";
import { amount, mdl, n2 } from "@/lib/format";
import { Modal } from "@/components/ui/Modal";
import { Checkbox, Field, StockBadge, Toggle } from "@/components/ui/primitives";
import { useUI } from "@/components/ui/ui-context";

type Base = { onClose: () => void };
const VAT = 0.2;

/* 6 ─ Adaugă articol din Depozit în comandă */
export function AddFromStockModal({ onClose, nr = "#00128", onAdd }: Base & { nr?: string; onAdd?: (l: { material: Material; qty: number }) => void }) {
  const ui = useUI();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("Toate");
  const [sel, setSel] = useState<Material>(MATERIALS[0]!);
  const [qty, setQty] = useState("2");
  const list = useMemo(
    () => MATERIALS.filter((m) => (cat === "Toate" || m.category === cat) && (!q || `${m.name} ${m.code}`.toLowerCase().includes(q.toLowerCase()))),
    [q, cat],
  );
  const n = Number(qty.replace(",", ".")) || 0;
  const after = sel.stock - n;
  return (
    <Modal
      title="Adaugă articol din Depozit"
      sub={`Materialul selectat se rezervă pentru comanda ${nr} și se descarcă la finalizare.`}
      icon={Boxes}
      tone="violet"
      size="lg"
      tall
      onClose={onClose}
      bodyClassName="!p-0"
      footer={
        <>
          <p className="text-[12.5px] text-muted sm:mr-auto">
            Cost: <b className="text-ink num">{mdl(n * sel.price)}</b>
          </p>
          <button className="btn btn-secondary" onClick={onClose}>Anulează</button>
          <button
            className="btn btn-primary"
            disabled={!n || after < 0}
            onClick={() => {
              onAdd?.({ material: sel, qty: n });
              ui.toast("Material adăugat pe comandă", { text: `${n2(n)} ${sel.unit} · ${sel.name}` });
              onClose();
            }}
          >
            <Plus className="h-4 w-4" /> Adaugă în comandă
          </button>
        </>
      }
    >
      <div className="grid min-h-full sm:grid-cols-[1fr_300px]">
        <div className="border-line p-5 sm:border-r sm:p-6">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle" />
            <input className="input pl-10" placeholder="Caută material sau cod…" value={q} onChange={(e) => setQ(e.target.value)} />
          </div>
          <div className="scroll-x mt-3 flex gap-2">
            {["Toate", ...MATERIAL_CATEGORIES].map((c) => (
              <button key={c} type="button" onClick={() => setCat(c)} className={clsx("chip", cat === c && "chip-active")}>
                {c}
              </button>
            ))}
          </div>
          <div className="mt-3 space-y-1.5">
            {list.map((m) => {
              const st = stockStatus(m);
              return (
                <button
                  key={m.id}
                  type="button"
                  disabled={st === "epuizat"}
                  onClick={() => setSel(m)}
                  className={clsx(
                    "flex w-full items-center gap-3 rounded-xl border px-3 py-2.5 text-left transition disabled:opacity-50",
                    sel.id === m.id ? "border-navy-900 bg-navy-50/60 ring-2 ring-navy-900/10" : "border-line hover:border-navy-300",
                  )}
                >
                  <span className="w-[68px] shrink-0 text-[11.5px] font-bold text-muted">{m.code}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-semibold">{m.name}</span>
                    <span className="block text-[11.5px] text-muted num">
                      {n2(m.stock)} {m.unit} disponibil · {amount(m.price)} MDL/{m.unit}
                    </span>
                  </span>
                  <StockBadge status={st} />
                </button>
              );
            })}
          </div>
        </div>
        <div className="bg-navy-50/50 p-5 sm:p-6">
          <p className="text-[11.5px] font-bold tracking-wide text-subtle uppercase">Selectat</p>
          <p className="mt-1.5 text-[15px] font-bold">{sel.name}</p>
          <p className="text-[12px] text-muted">{sel.code} · {sel.location}</p>
          <Field label={`Cantitate (${sel.unit})`} className="mt-5">
            <input className="input text-right text-[15px] font-bold num" value={qty} onChange={(e) => setQty(e.target.value)} inputMode="decimal" />
          </Field>
          <div className="mt-4 rounded-xl bg-white px-4 py-1 ring-1 ring-line">
            <Row k="Stoc disponibil" v={`${n2(sel.stock)} ${sel.unit}`} />
            <Row k="Rămâne după" v={<span className={after < sel.min ? "text-rose-600" : "text-emerald-700"}>{n2(after)} {sel.unit}</span>} />
            <Row k="Preț achiziție" v={`${amount(sel.price)} MDL`} />
            <Row k="Cost pe comandă" v={<b>{mdl(n * sel.price)}</b>} />
          </div>
          {after < sel.min && after >= 0 && (
            <p className="mt-3 flex gap-2 rounded-xl bg-amber-50 p-3 text-[12px] text-amber-800">
              <AlertTriangle className="h-4 w-4 shrink-0" /> Stocul va scădea sub pragul minim ({n2(sel.min)} {sel.unit}). Se va genera alertă.
            </p>
          )}
          {after < 0 && (
            <p className="mt-3 flex gap-2 rounded-xl bg-rose-50 p-3 text-[12px] text-rose-700">
              <AlertTriangle className="h-4 w-4 shrink-0" /> Cantitate mai mare decât stocul disponibil.
            </p>
          )}
        </div>
      </div>
    </Modal>
  );
}

function Row({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex justify-between border-b border-line py-2 text-[12.5px] last:border-0">
      <span className="text-muted">{k}</span>
      <span className="font-semibold num">{v}</span>
    </div>
  );
}

/* 7 ─ Intrare marfă / aprovizionare */
type SupplyLine = { materialId: string; qty: number; price: number };

export function StockInModal({ onClose }: Base) {
  const ui = useUI();
  const [supplier, setSupplier] = useState(SUPPLIERS[1]!);
  const [lines, setLines] = useState<SupplyLine[]>([
    { materialId: "m2", qty: 20, price: 85 },
    { materialId: "m7", qty: 25, price: 42 },
    { materialId: "m6", qty: 10, price: 38 },
  ]);
  const [updatePrice, setUpdatePrice] = useState(true);
  const net = lines.reduce((s, l) => s + l.qty * l.price, 0);
  const upd = (i: number, patch: Partial<SupplyLine>) => setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));
  return (
    <Modal
      title="Intrare marfă (aprovizionare)"
      sub="Recepție pe bază de factură. Se generează automat documentul AP-0044."
      icon={Truck}
      tone="green"
      size="xl"
      tall
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-ghost sm:mr-auto" onClick={() => ui.toast("Ciornă salvată", { tone: "info" })}>Salvează ciornă</button>
          <button className="btn btn-secondary" onClick={onClose}>Anulează</button>
          <button
            className="btn btn-primary"
            onClick={() => {
              ui.toast("Recepție înregistrată · AP-0044", { text: `${lines.length} articole · ${mdl(net * (1 + VAT))}` });
              onClose();
            }}
          >
            <CheckCircle2 className="h-4 w-4" /> Recepționează marfa
          </button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-4">
        <Field label="Furnizor" className="sm:col-span-2" required>
          <select className="input" value={supplier} onChange={(e) => setSupplier(e.target.value)}>
            {SUPPLIERS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Nr. factură" required>
          <input className="input" defaultValue="TP-4012" />
        </Field>
        <Field label="Data recepției">
          <input type="date" className="input" defaultValue="2026-12-03" />
        </Field>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <h3 className="text-[13px] font-bold tracking-wide text-navy-500 uppercase">Articole recepționate</h3>
        <button type="button" className="btn btn-secondary btn-sm" onClick={() => setLines((l) => [...l, { materialId: "m1", qty: 1, price: MATERIALS[0]!.price }])}>
          <Plus className="h-4 w-4" /> Adaugă linie
        </button>
      </div>
      <div className="mt-3 overflow-x-auto rounded-2xl border border-line">
        <table className="tbl min-w-[720px]">
          <thead>
            <tr>
              <th className="w-[42%]">Material</th>
              <th className="text-right">Cantitate</th>
              <th>UM</th>
              <th className="text-right">Preț unitar (fără TVA)</th>
              <th className="text-right">Valoare</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {lines.map((l, i) => {
              const m = MATERIALS.find((x) => x.id === l.materialId)!;
              return (
                <tr key={i}>
                  <td>
                    <select className="input input-sm" value={l.materialId} onChange={(e) => upd(i, { materialId: e.target.value, price: MATERIALS.find((x) => x.id === e.target.value)!.price })}>
                      {MATERIALS.map((x) => <option key={x.id} value={x.id}>{x.code} · {x.name}</option>)}
                    </select>
                  </td>
                  <td className="text-right">
                    <input className="input input-sm w-20 text-right num" value={l.qty} onChange={(e) => upd(i, { qty: Number(e.target.value) || 0 })} inputMode="decimal" />
                  </td>
                  <td className="text-muted">{m.unit}</td>
                  <td className="text-right">
                    <input className="input input-sm w-28 text-right num" value={l.price} onChange={(e) => upd(i, { price: Number(e.target.value) || 0 })} inputMode="decimal" />
                  </td>
                  <td className="text-right font-semibold num">{amount(l.qty * l.price)}</td>
                  <td className="w-10">
                    <button type="button" className="btn btn-ghost btn-icon h-8 w-8 text-subtle hover:text-rose-600" onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))} aria-label="Șterge linia">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-[1fr_320px]">
        <div className="space-y-3">
          <Checkbox checked={updatePrice} onChange={setUpdatePrice} label="Actualizează prețul mediu de achiziție" sub="Recalculează costul materialelor folosite în servicii (CMP)" />
          <Field label="Observații recepție">
            <textarea className="input" rows={2} placeholder="Ex: 2 tricouri cu defect de cusătură, returnate furnizorului" />
          </Field>
        </div>
        <div className="rounded-2xl bg-navy-950 p-5 text-white">
          <div className="flex justify-between text-[13px] text-white/65"><span>Valoare fără TVA</span><span className="num">{amount(net)} MDL</span></div>
          <div className="mt-2 flex justify-between text-[13px] text-white/65"><span>TVA 20%</span><span className="num">{amount(net * VAT)} MDL</span></div>
          <div className="mt-3 flex items-end justify-between border-t border-white/10 pt-3">
            <span className="text-[13px] font-semibold">Total factură</span>
            <span className="text-[22px] font-extrabold text-sun-400 num">{amount(net * (1 + VAT))} MDL</span>
          </div>
        </div>
      </div>
    </Modal>
  );
}

/* 8 ─ Adaugă / editează material */
export function MaterialModal({ onClose, material }: Base & { material?: Material }) {
  const ui = useUI();
  const edit = !!material;
  const m = material ?? { id: "", code: "MAT-0015", name: "", category: MATERIAL_CATEGORIES[0]!, unit: "buc", stock: 0, min: 10, price: 0, supplier: SUPPLIERS[0]!, location: "" };
  const [stock, setStock] = useState(String(m.stock));
  const [min, setMin] = useState(String(m.min));
  const [price, setPrice] = useState(String(m.price));
  const [alerts, setAlerts] = useState(true);
  const [active, setActive] = useState(true);
  const value = (Number(stock) || 0) * (Number(price) || 0);
  return (
    <Modal
      title={edit ? "Editează material" : "Adaugă material"}
      sub={edit ? `${m.code} · ${m.name}` : "Material nou în nomenclatorul depozitului."}
      icon={PackagePlus}
      tone="violet"
      size="lg"
      tall
      onClose={onClose}
      footer={
        <>
          {edit && (
            <button className="btn btn-ghost text-rose-600 hover:bg-rose-50 hover:text-rose-700 sm:mr-auto" onClick={() => ui.open("confirmDelete", { entity: "materialul", name: m.name })}>
              <Trash2 className="h-4 w-4" /> Șterge
            </button>
          )}
          <button className="btn btn-secondary" onClick={onClose}>Anulează</button>
          <button
            className="btn btn-primary"
            onClick={() => {
              ui.toast(edit ? "Material actualizat" : "Material adăugat în depozit");
              onClose();
            }}
          >
            <CheckCircle2 className="h-4 w-4" /> {edit ? "Salvează modificările" : "Adaugă material"}
          </button>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-6">
        <Field label="Denumire material" className="sm:col-span-4" required>
          <input className="input" defaultValue={m.name} placeholder="Ex: Cană albă 330 ml" />
        </Field>
        <Field label="Cod intern" className="sm:col-span-2" required>
          <input className="input font-semibold uppercase" defaultValue={m.code} />
        </Field>
        <Field label="Categorie" className="sm:col-span-3">
          <select className="input" defaultValue={m.category}>
            {MATERIAL_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <Field label="Unitate de măsură" className="sm:col-span-3">
          <select className="input" defaultValue={m.unit}>
            {["buc", "m²", "ml", "foaie", "coală", "set", "rolă", "kg"].map((u) => <option key={u}>{u}</option>)}
          </select>
        </Field>
        <Field label={edit ? "Stoc curent" : "Stoc inițial"} hint={edit ? "Se modifică prin intrări / consumuri / inventar" : undefined} className="sm:col-span-2">
          <input className="input text-right num" value={stock} onChange={(e) => setStock(e.target.value)} disabled={edit} inputMode="decimal" />
        </Field>
        <Field label="Prag minim (alertă)" className="sm:col-span-2">
          <input className="input text-right num" value={min} onChange={(e) => setMin(e.target.value)} inputMode="decimal" />
        </Field>
        <Field label="Preț achiziție (MDL, fără TVA)" className="sm:col-span-2">
          <input className="input text-right num" value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" />
        </Field>
        <Field label="Furnizor principal" className="sm:col-span-3">
          <select className="input" defaultValue={m.supplier}>
            {SUPPLIERS.map((s) => <option key={s}>{s}</option>)}
          </select>
        </Field>
        <Field label="Locație în depozit" className="sm:col-span-3">
          <input className="input" defaultValue={m.location} placeholder="Ex: Raft C3" />
        </Field>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-3">
        <div className="rounded-2xl bg-navy-50 p-4">
          <p className="text-[12px] font-semibold text-muted">Valoare stoc</p>
          <p className="mt-1 text-[18px] font-extrabold num">{mdl(value)}</p>
        </div>
        <label className="flex items-center justify-between gap-3 rounded-2xl border border-line p-4">
          <span>
            <span className="block text-[13px] font-semibold">Alerte stoc</span>
            <span className="block text-[11.5px] text-muted">Sub pragul minim</span>
          </span>
          <Toggle checked={alerts} onChange={setAlerts} />
        </label>
        <label className="flex items-center justify-between gap-3 rounded-2xl border border-line p-4">
          <span>
            <span className="block text-[13px] font-semibold">Activ</span>
            <span className="block text-[11.5px] text-muted">Disponibil în comenzi</span>
          </span>
          <Toggle checked={active} onChange={setActive} />
        </label>
      </div>
    </Modal>
  );
}
