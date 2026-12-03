"use client";

import clsx from "clsx";
import {
  AlertTriangle,
  BellRing,
  Boxes,
  Building2,
  CheckCheck,
  CheckCircle2,
  ChartColumn,
  Download,
  FileSpreadsheet,
  FileText,
  Layers,
  MonitorSmartphone,
  Plus,
  Settings,
  Share,
  ShoppingBag,
  SquarePlus,
  Trash2,
  UserPlus,
  WifiOff,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { MATERIALS, NOTIFICATIONS, SERVICE_CATEGORIES, type Service } from "@/lib/data";
import { amount, mdl } from "@/lib/format";
import { ConfirmModal, Modal } from "@/components/ui/Modal";
import { Checkbox, Field, IconTile, Segmented, Tabs, Toggle, type Tone } from "@/components/ui/primitives";
import { useUI } from "@/components/ui/ui-context";
import { asset } from "@/lib/base";

type Base = { onClose: () => void };

/* 2 ─ Client nou */
export function NewClientModal({ onClose }: Base) {
  const ui = useUI();
  const [type, setType] = useState<"PJ" | "PF">("PJ");
  const [gdpr, setGdpr] = useState(true);
  return (
    <Modal
      title="Client nou"
      sub="Datele se salvează în baza de clienți și pot fi folosite la comenzi ulterioare."
      icon={UserPlus}
      tone="sky"
      size="lg"
      tall
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Anulează</button>
          <button className="btn btn-primary" onClick={() => { ui.toast("Client salvat", { text: "A fost adăugat în lista de clienți." }); onClose(); }}>
            <CheckCircle2 className="h-4 w-4" /> Salvează clientul
          </button>
        </>
      }
    >
      <Segmented value={type} onChange={setType} className="w-full sm:w-auto" options={[{ value: "PJ", label: <><Building2 className="h-4 w-4" /> Persoană juridică</> }, { value: "PF", label: <><UserPlus className="h-4 w-4" /> Persoană fizică</> }]} />
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {type === "PJ" ? (
          <>
            <Field label="Denumire firmă" className="sm:col-span-2" required>
              <input className="input" placeholder="Ex: SC Exemplu Design SRL" />
            </Field>
            <Field label="IDNO (cod fiscal)" required>
              <div className="flex gap-2">
                <input className="input" placeholder="1018600012345" />
                <button type="button" className="btn btn-secondary shrink-0" onClick={() => ui.toast("Cod fiscal valid", { tone: "info", text: "IDNO verificat (13 cifre)." })}>
                  <Zap className="h-4 w-4 text-sun-500" /> Verifică
                </button>
              </div>
            </Field>
            <Field label="Cont bancar (IBAN)">
              <input className="input" placeholder="MD24AG000225100013104168" />
            </Field>
            <Field label="Persoană de contact">
              <input className="input" placeholder="Nume Prenume" />
            </Field>
          </>
        ) : (
          <>
            <Field label="Nume" required><input className="input" placeholder="Popescu" /></Field>
            <Field label="Prenume" required><input className="input" placeholder="Ana" /></Field>
          </>
        )}
        <Field label="Telefon" required>
          <input className="input" placeholder="+373 6x xxx xxx" inputMode="tel" />
        </Field>
        <Field label="Email" hint="Opțional · pentru confirmări și facturi">
          <input className="input" placeholder="client@exemplu.ro" inputMode="email" />
        </Field>
        <Field label="Adresă" className="sm:col-span-2">
          <input className="input" placeholder="Stradă, număr, bloc, apartament" />
        </Field>
        <Field label="Localitate"><input className="input" placeholder="Chișinău" /></Field>
        <Field label="Sector / raion">
          <select className="input" defaultValue="Botanica">
            {["Botanica", "Buiucani", "Centru", "Ciocana", "Râșcani", "Bălți", "Ialoveni", "Orhei", "Cahul", "Ungheni"].map((j) => <option key={j}>{j}</option>)}
          </select>
        </Field>
        <Field label="Observații" className="sm:col-span-2">
          <textarea className="input" rows={2} placeholder="Ex: preferă livrare după ora 14:00" />
        </Field>
      </div>
      <div className="mt-4">
        <Checkbox checked={gdpr} onChange={setGdpr} label="Clientul și-a dat acordul pentru prelucrarea datelor (GDPR)" />
      </div>
    </Modal>
  );
}

/* 9 ─ Adaugă / editează serviciu */
export function ServiceModal({ onClose, service }: Base & { service?: Service }) {
  const ui = useUI();
  const edit = !!service;
  const [tab, setTab] = useState<"detalii" | "reteta" | "preturi">("detalii");
  const [price, setPrice] = useState(String(service?.price ?? 120));
  const [labor, setLabor] = useState("8");
  const [active, setActive] = useState(service?.active ?? true);
  const [recipe, setRecipe] = useState(service?.recipe.length ? service.recipe : [{ materialId: "m1", qty: 1 }, { materialId: "m3", qty: 1 }, { materialId: "m4", qty: 1 }]);
  const matCost = recipe.reduce((s, r) => s + (MATERIALS.find((m) => m.id === r.materialId)?.price ?? 0) * r.qty, 0);
  const cost = matCost + (Number(labor) || 0);
  const p = Number(price) || 0;
  const margin = p ? ((p - cost) / p) * 100 : 0;
  return (
    <Modal
      title={edit ? "Editează serviciu" : "Serviciu nou"}
      sub={edit ? service!.name : "Definește prețul, costul estimat și materialele recomandate."}
      icon={Layers}
      tone="yellow"
      size="lg"
      tall
      onClose={onClose}
      bodyClassName="!pt-0"
      footer={
        <>
          <div className="flex items-center gap-4 text-[12.5px] sm:mr-auto">
            <span className="text-muted">Cost <b className="text-ink num">{mdl(cost)}</b></span>
            <span className="text-muted">Marjă <b className={clsx("num", margin >= 40 ? "text-emerald-700" : margin >= 20 ? "text-amber-600" : "text-rose-600")}>{margin.toFixed(1).replace(".", ",")}%</b></span>
          </div>
          <button className="btn btn-secondary" onClick={onClose}>Anulează</button>
          <button className="btn btn-primary" onClick={() => { ui.toast(edit ? "Serviciu actualizat" : "Serviciu creat"); onClose(); }}>
            <CheckCircle2 className="h-4 w-4" /> {edit ? "Salvează" : "Creează serviciul"}
          </button>
        </>
      }
    >
      <div className="sticky top-0 z-[2] -mx-5 mb-5 border-b border-line bg-white px-5 sm:-mx-7 sm:px-7">
        <Tabs value={tab} onChange={setTab} tabs={[{ value: "detalii", label: "Detalii" }, { value: "reteta", label: "Rețetă materiale", count: recipe.length }, { value: "preturi", label: "Prețuri pe cantitate" }]} />
      </div>
      {tab === "detalii" && (
        <div className="grid gap-4 sm:grid-cols-6">
          <Field label="Denumire serviciu" className="sm:col-span-6" required>
            <input className="input" defaultValue={service?.name ?? ""} placeholder="Ex: Cană personalizată 330 ml" />
          </Field>
          <Field label="Categorie" className="sm:col-span-3">
            <select className="input" defaultValue={service?.category ?? "Sublimare & căni"}>
              {SERVICE_CATEGORIES.map((c) => <option key={c.id}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Unitate de măsură" className="sm:col-span-3">
            <select className="input" defaultValue={service?.unit ?? "buc"}>
              {["buc", "m²", "set", "foaie", "oră"].map((u) => <option key={u}>{u}</option>)}
            </select>
          </Field>
          <Field label="Preț vânzare (MDL, TVA inclus)" className="sm:col-span-2" required>
            <input className="input text-right font-semibold num" value={price} onChange={(e) => setPrice(e.target.value)} inputMode="decimal" />
          </Field>
          <Field label="Manoperă estimată / UM" className="sm:col-span-2">
            <input className="input text-right num" value={labor} onChange={(e) => setLabor(e.target.value)} inputMode="decimal" />
          </Field>
          <Field label="Timp producție" className="sm:col-span-2">
            <select className="input" defaultValue="24 ore">
              {["Pe loc", "24 ore", "48 ore", "3–5 zile"].map((u) => <option key={u}>{u}</option>)}
            </select>
          </Field>
          <Field label="Descriere / specificații" className="sm:col-span-6">
            <textarea className="input" rows={3} defaultValue={service ? "Imprimare color de înaltă rezoluție, culori rezistente la spălare." : ""} placeholder="Ce include serviciul, finisaje, formate acceptate…" />
          </Field>
          <label className="flex items-center justify-between gap-3 rounded-2xl border border-line p-4 sm:col-span-6">
            <span>
              <span className="block text-[13px] font-semibold">Serviciu activ</span>
              <span className="block text-[11.5px] text-muted">Disponibil la crearea comenzilor</span>
            </span>
            <Toggle checked={active} onChange={setActive} />
          </label>
        </div>
      )}
      {tab === "reteta" && (
        <div>
          <p className="text-[13px] text-muted">Materialele recomandate per unitate. Se propun automat pe comandă și calculează costul estimat.</p>
          <div className="mt-4 space-y-2">
            {recipe.map((r, i) => {
              const m = MATERIALS.find((x) => x.id === r.materialId)!;
              return (
                <div key={i} className="flex flex-wrap items-center gap-3 rounded-xl border border-line p-3">
                  <select className="input input-sm min-w-0 flex-1" value={r.materialId} onChange={(e) => setRecipe((rs) => rs.map((x, j) => (j === i ? { ...x, materialId: e.target.value } : x)))}>
                    {MATERIALS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
                  </select>
                  <div className="flex items-center gap-1.5">
                    <input className="input input-sm w-20 text-right num" value={r.qty} onChange={(e) => setRecipe((rs) => rs.map((x, j) => (j === i ? { ...x, qty: Number(e.target.value) || 0 } : x)))} />
                    <span className="w-10 text-[12px] text-muted">{m.unit}</span>
                  </div>
                  <span className="w-24 text-right text-[13px] font-semibold num">{amount(m.price * r.qty)} MDL</span>
                  <button type="button" className="btn btn-ghost btn-icon h-8 w-8 text-subtle hover:text-rose-600" onClick={() => setRecipe((rs) => rs.filter((_, j) => j !== i))} aria-label="Elimină">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
          <button type="button" className="btn btn-secondary btn-sm mt-3" onClick={() => setRecipe((r) => [...r, { materialId: "m1", qty: 0.01 }])}>
            <Plus className="h-4 w-4" /> Adaugă material
          </button>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <MiniStat label="Cost materiale / UM" value={mdl(matCost)} />
            <MiniStat label="Manoperă / UM" value={mdl(Number(labor) || 0)} />
            <MiniStat label="Cost total estimat" value={mdl(cost)} strong />
          </div>
        </div>
      )}
      {tab === "preturi" && (
        <div>
          <p className="text-[13px] text-muted">Reduceri automate în funcție de cantitate. Prețul se aplică pe linia de comandă.</p>
          <div className="mt-4 overflow-hidden rounded-2xl border border-line">
            <table className="tbl">
              <thead><tr><th>Interval cantitate</th><th className="text-right">Preț / UM</th><th className="text-right">Reducere</th><th className="text-right">Marjă</th></tr></thead>
              <tbody>
                {[[1, 49, 0], [50, 199, 8], [200, 499, 14], [500, null, 20]].map(([a, b, d]) => {
                  const up = p * (1 - (d as number) / 100);
                  const mg = up ? ((up - cost) / up) * 100 : 0;
                  return (
                    <tr key={a}>
                      <td className="font-medium">{a} – {b ?? "∞"} buc</td>
                      <td className="text-right font-semibold num">{amount(up)} MDL</td>
                      <td className="text-right text-muted num">{d ? `−${d}%` : "—"}</td>
                      <td className={clsx("text-right font-semibold num", mg >= 40 ? "text-emerald-700" : mg >= 20 ? "text-amber-600" : "text-rose-600")}>{mg.toFixed(1).replace(".", ",")}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Modal>
  );
}

function MiniStat({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={clsx("rounded-2xl p-4", strong ? "bg-navy-950 text-white" : "bg-navy-50")}>
      <p className={clsx("text-[12px] font-semibold", strong ? "text-white/60" : "text-muted")}>{label}</p>
      <p className={clsx("mt-1 text-[17px] font-extrabold num", strong && "text-sun-400")}>{value}</p>
    </div>
  );
}

/* 10 ─ Export raport */
export function ExportReportModal({ onClose }: Base) {
  const ui = useUI();
  const [format, setFormat] = useState<"pdf" | "xlsx" | "csv">("pdf");
  const sections = ["Rezumat financiar (vânzări, cheltuieli, profit)", "Evoluție și grafice", "Performanță servicii", "Comenzi și statistici", "Detaliu cheltuieli", "Consum materiale"];
  const [checked, setChecked] = useState<Record<string, boolean>>(Object.fromEntries(sections.map((s, i) => [s, i < 4])));
  const [cmp, setCmp] = useState(true);
  const [header, setHeader] = useState(true);
  const [email, setEmail] = useState(false);
  const formats = [
    { id: "pdf" as const, label: "PDF", sub: "Raport complet, gata de printat", icon: FileText, tone: "red" as Tone },
    { id: "xlsx" as const, label: "Excel", sub: "Foi separate pe secțiuni (.xlsx)", icon: FileSpreadsheet, tone: "green" as Tone },
    { id: "csv" as const, label: "CSV", sub: "Date brute pentru import", icon: FileText, tone: "navy" as Tone },
  ];
  const count = Object.values(checked).filter(Boolean).length;
  return (
    <Modal
      title="Export raport"
      sub="Alege formatul, intervalul și conținutul raportului."
      icon={Download}
      tone="navy"
      size="md"
      tall
      onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Anulează</button>
          <button
            className="btn btn-primary"
            disabled={!count}
            onClick={() => {
              ui.toast("Raportul a fost generat", { text: `raport-unprint-2026.${format} · ${count} secțiuni` });
              onClose();
            }}
          >
            <Download className="h-4 w-4" /> Exportă raportul
          </button>
        </>
      }
    >
      <span className="label">Format</span>
      <div className="grid gap-2 sm:grid-cols-3">
        {formats.map((f) => (
          <button
            key={f.id}
            type="button"
            onClick={() => setFormat(f.id)}
            className={clsx("flex items-center gap-3 rounded-2xl border p-3 text-left transition sm:flex-col sm:items-start", format === f.id ? "border-navy-900 ring-2 ring-navy-900/10" : "border-line hover:border-navy-300")}
          >
            <IconTile icon={f.icon} tone={f.tone} size={38} />
            <span>
              <span className="block text-[14px] font-bold">{f.label}</span>
              <span className="block text-[11.5px] leading-snug text-muted">{f.sub}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Field label="Interval de date">
          <select className="input" defaultValue="dec">
            <option value="dec">01.12.2026 – 31.12.2026</option>
            <option>01.07.2026 – 31.12.2026</option>
            <option>01.01.2026 – 31.12.2026</option>
          </select>
        </Field>
        <Field label="Grupare după">
          <select className="input" defaultValue="Lună">
            {["Zi", "Săptămână", "Lună", "Trimestru"].map((g) => <option key={g}>{g}</option>)}
          </select>
        </Field>
        <label className="flex items-center justify-between gap-3 rounded-2xl border border-line p-3.5 sm:col-span-2">
          <span>
            <span className="block text-[13px] font-semibold">Include comparativ</span>
            <span className="block text-[11.5px] text-muted">Cu perioada precedentă</span>
          </span>
          <Toggle checked={cmp} onChange={setCmp} />
        </label>
      </div>
      <div className="mt-5 flex items-center justify-between">
        <span className="label mb-0">Conținut raport</span>
        <button type="button" className="text-[12px] font-semibold text-cyan" onClick={() => setChecked(Object.fromEntries(sections.map((s) => [s, true])))}>
          Selectează tot
        </button>
      </div>
      <div className="mt-2 space-y-3 rounded-2xl border border-line p-4">
        {sections.map((s) => (
          <Checkbox key={s} checked={!!checked[s]} onChange={(v) => setChecked((c) => ({ ...c, [s]: v }))} label={s} />
        ))}
      </div>
      <div className="mt-4 space-y-3">
        <Checkbox checked={header} onChange={setHeader} label="Include antetul companiei și logo-ul" />
        <Checkbox checked={email} onChange={setEmail} label="Trimite și pe email" sub="contabilitate@unprint.md" />
      </div>
    </Modal>
  );
}

/* 13 ─ Confirmă ștergerea */
export function ConfirmDeleteModal({ onClose, entity = "comanda", name = "#00121", onDone }: Base & { entity?: string; name?: string; onDone?: () => void }) {
  const ui = useUI();
  const [text, setText] = useState("");
  return (
    <ConfirmModal
      icon={Trash2}
      tone="red"
      title={`Ștergi ${entity} ${name}?`}
      text="Acțiunea este definitivă și nu poate fi anulată. Datele asociate vor fi eliminate din rapoarte."
      confirmLabel="Șterge definitiv"
      confirmClass="btn-danger"
      confirmDisabled={text.trim().toUpperCase() !== "ȘTERGE" && text.trim().toUpperCase() !== "STERGE"}
      onClose={onClose}
      onConfirm={() => {
        onDone?.();
        ui.toast(`${entity[0]!.toUpperCase()}${entity.slice(1)} ${name} a fost ștearsă`, { tone: "error" });
        onClose();
      }}
    >
      <div className="flex gap-2.5 rounded-xl bg-rose-50 p-3 text-[12.5px] text-rose-800">
        <AlertTriangle className="h-4 w-4 shrink-0" />
        Recomandăm arhivarea în locul ștergerii pentru a păstra istoricul financiar.
      </div>
      <Field label="Scrie ȘTERGE pentru confirmare" className="mt-4">
        <input className="input" value={text} onChange={(e) => setText(e.target.value)} placeholder="ȘTERGE" autoFocus />
      </Field>
    </ConfirmModal>
  );
}

/* 14 ─ Notificări */
const KIND: Record<string, { icon: typeof ShoppingBag; tone: Tone; label: string }> = {
  order: { icon: ShoppingBag, tone: "sky", label: "Comenzi" },
  stock: { icon: Boxes, tone: "red", label: "Depozit" },
  finance: { icon: ChartColumn, tone: "green", label: "Financiar" },
  system: { icon: Settings, tone: "navy", label: "Sistem" },
};

export function NotificationsModal({ onClose }: Base) {
  const [tab, setTab] = useState<"toate" | "necitite">("toate");
  const [kind, setKind] = useState<string>("all");
  const [items, setItems] = useState(NOTIFICATIONS);
  const list = items.filter((n) => (tab === "toate" || n.unread) && (kind === "all" || n.kind === kind));
  const unread = items.filter((n) => n.unread).length;
  return (
    <Modal
      title="Notificări"
      sub={unread ? `${unread} necitite` : "Ești la zi"}
      icon={BellRing}
      tone="pink"
      size="md"
      tall
      onClose={onClose}
      bodyClassName="!p-0"
      headerExtra={
        <button type="button" className="btn btn-ghost btn-sm -mt-0.5 hidden text-cyan sm:inline-flex" onClick={() => setItems((is) => is.map((n) => ({ ...n, unread: false })))}>
          <CheckCheck className="h-4 w-4" /> Marchează citite
        </button>
      }
      footer={
        <Link href="/setari?tab=notificari" onClick={onClose} className="btn btn-ghost w-full sm:w-auto">
          <Settings className="h-4 w-4" /> Setări notificări
        </Link>
      }
    >
      <div className="sticky top-0 z-[2] border-b border-line bg-white px-5 sm:px-7">
        <Tabs value={tab} onChange={setTab} tabs={[{ value: "toate", label: "Toate", count: items.length }, { value: "necitite", label: "Necitite", count: unread }]} />
      </div>
      <div className="scroll-x flex gap-2 px-5 pt-4 sm:px-7">
        <button type="button" className={clsx("chip", kind === "all" && "chip-active")} onClick={() => setKind("all")}>Toate tipurile</button>
        {Object.entries(KIND).map(([k, v]) => (
          <button key={k} type="button" className={clsx("chip", kind === k && "chip-active")} onClick={() => setKind(k)}>{v.label}</button>
        ))}
      </div>
      <div className="px-3 py-3 sm:px-4">
        {list.length === 0 && <p className="py-12 text-center text-[13px] text-muted">Nicio notificare în această categorie.</p>}
        {list.map((n) => {
          const k = KIND[n.kind]!;
          return (
            <Link
              key={n.id}
              href={n.href ?? "#"}
              onClick={() => { setItems((is) => is.map((x) => (x.id === n.id ? { ...x, unread: false } : x))); onClose(); }}
              className={clsx("relative flex gap-3.5 rounded-2xl px-3 py-3 transition hover:bg-navy-50", n.unread && "bg-sun-50/60")}
            >
              <IconTile icon={k.icon} tone={k.tone} size={40} />
              <div className="min-w-0 flex-1">
                <p className="text-[13.5px] leading-snug font-semibold">{n.title}</p>
                <p className="mt-0.5 text-[12.5px] text-muted">{n.body}</p>
                <p className="mt-1 text-[11.5px] font-medium text-subtle">{n.time}</p>
              </div>
              {n.unread && <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-magenta" />}
            </Link>
          );
        })}
      </div>
    </Modal>
  );
}

/* 15 ─ Instalare PWA */
type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
let deferred: BIPEvent | null = null;
if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as BIPEvent;
  });
}

export function InstallPwaModal({ onClose }: Base) {
  const ui = useUI();
  const [platform, setPlatform] = useState<"android" | "ios">("android");
  useEffect(() => {
    if (/iphone|ipad|ipod/i.test(navigator.userAgent)) setPlatform("ios");
  }, []);
  const benefits = [
    { icon: Zap, t: "Pornire instantă", d: "Direct de pe ecranul principal, fără browser" },
    { icon: BellRing, t: "Notificări push", d: "Comenzi noi, termene și alerte de stoc" },
    { icon: WifiOff, t: "Funcționează și offline", d: "Consultă comenzile și când semnalul e slab" },
    { icon: MonitorSmartphone, t: "Ecran complet", d: "Interfață optimizată pentru telefon și tabletă" },
  ];
  return (
    <Modal title="Instalează aplicația un.print" sub="Gratuit · ocupă sub 2 MB" icon={Download} tone="yellow" size="md" onClose={onClose}
      footer={
        <>
          <button className="btn btn-secondary" onClick={onClose}>Mai târziu</button>
          {platform === "android" && (
            <button
              className="btn btn-primary"
              onClick={async () => {
                if (deferred) {
                  await deferred.prompt();
                  deferred = null;
                } else ui.toast("Folosește meniul browserului → „Instalează aplicația”", { tone: "info" });
                onClose();
              }}
            >
              <Download className="h-4 w-4" /> Instalează acum
            </button>
          )}
        </>
      }
    >
      <div className="splash-bg relative flex items-center gap-4 overflow-hidden rounded-3xl p-5 text-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset("/icon-192.png")} alt="" className="h-16 w-16 rounded-2xl shadow-raise ring-1 ring-white/20" />
        <div>
          <p className="text-[17px] font-extrabold">un.print CRM</p>
          <p className="text-[12.5px] text-white/65">Comenzi, producție și stocuri — în buzunar.</p>
        </div>
      </div>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {benefits.map((b) => (
          <div key={b.t} className="flex gap-3 rounded-2xl border border-line p-3.5">
            <IconTile icon={b.icon} tone="navy" size={36} />
            <div>
              <p className="text-[13px] font-bold">{b.t}</p>
              <p className="text-[12px] leading-snug text-muted">{b.d}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="mt-5">
        <Segmented value={platform} onChange={setPlatform} size="sm" options={[{ value: "android", label: "Android / Desktop" }, { value: "ios", label: "iPhone / iPad" }]} />
        {platform === "ios" ? (
          <ol className="mt-3 space-y-2 text-[13px]">
            <li className="flex items-center gap-2.5"><Step n={1} /> Apasă <Share className="h-4 w-4 text-cyan" /> <b>Partajează</b> în Safari</li>
            <li className="flex items-center gap-2.5"><Step n={2} /> Alege <SquarePlus className="h-4 w-4 text-cyan" /> <b>Adaugă pe ecranul principal</b></li>
            <li className="flex items-center gap-2.5"><Step n={3} /> Confirmă cu <b>Adaugă</b></li>
          </ol>
        ) : (
          <p className="mt-3 text-[13px] text-muted">Apasă „Instalează acum”. Aplicația apare pe ecranul principal și în lista de aplicații.</p>
        )}
      </div>
    </Modal>
  );
}
function Step({ n }: { n: number }) {
  return <span className="flex h-6 w-6 items-center justify-center rounded-full bg-navy-900 text-[11px] font-bold text-white">{n}</span>;
}
