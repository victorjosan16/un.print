"use client";

import clsx from "clsx";
import {
  Bell,
  Building2,
  CheckCircle2,
  CloudUpload,
  Coins,
  DatabaseBackup,
  Download,
  FileText,
  Hash,
  Languages,
  Monitor,
  Moon,
  Palette,
  Pencil,
  Plus,
  Ruler,
  Search,
  Settings,
  Shield,
  Sun,
  Tags,
  Trash2,
  Truck,
  Upload,
  UserPlus,
  Users,
  UsersRound,
  type LucideIcon,
} from "lucide-react";
import { useState, type ReactNode } from "react";
import { CLIENTS, GENERAL_EXPENSES, MATERIAL_CATEGORIES, SERVICE_CATEGORIES, USERS } from "@/lib/data";
import { amount, mdl, n0 } from "@/lib/format";
import { Avatar, Badge, Card, Checkbox, Field, IconTile, Segmented, Toggle } from "@/components/ui/primitives";
import { useUI } from "@/components/ui/ui-context";
import { PageContainer, SubNav, setTabParam } from "@/components/shell/Page";
import { asset } from "@/lib/base";

type Cat = { id: string; label: string; icon: LucideIcon; desc: string };
const CATS: Cat[] = [
  { id: "general", label: "General", icon: Settings, desc: "Fus orar, monedă, format dată" },
  { id: "companie", label: "Companie", icon: Building2, desc: "Date firmă, antet, logo" },
  { id: "utilizatori", label: "Utilizatori & Roluri", icon: Users, desc: "Conturi, permisiuni" },
  { id: "clienti", label: "Clienți", icon: UsersRound, desc: "Baza de clienți, câmpuri" },
  { id: "categorii", label: "Categorii", icon: Tags, desc: "Servicii și materiale" },
  { id: "um", label: "Unități de măsură", icon: Ruler, desc: "buc, m², ml, foaie…" },
  { id: "livrare", label: "Livrare", icon: Truck, desc: "Metode și tarife" },
  { id: "financiar", label: "Setări financiare", icon: Coins, desc: "TVA, cheltuieli generale" },
  { id: "documente", label: "Documente & Numere", icon: Hash, desc: "Serii și numerotare" },
  { id: "notificari", label: "Notificări", icon: Bell, desc: "Email, SMS, push" },
  { id: "aspect", label: "Aspect & Limbă", icon: Palette, desc: "Temă, densitate, limbă" },
  { id: "backup", label: "Backup & Export", icon: DatabaseBackup, desc: "Copii de siguranță" },
];

export function SettingsView({ initialTab }: { initialTab?: string }) {
  const ui = useUI();
  const [tab, setTab] = useState(CATS.some((c) => c.id === initialTab) ? initialTab! : "general");
  const change = (t: string) => { setTab(t); setTabParam(t); };
  const cat = CATS.find((c) => c.id === tab)!;
  const save = () => ui.toast("Setările au fost salvate");

  return (
    <>
      <SubNav section="Setări" icon={Settings} value={tab} onChange={change} tabs={CATS.map((c) => ({ value: c.id, label: c.label }))} />
      <PageContainer>
        {/* category grid */}
        <div className="mb-6 grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-6">
          {CATS.map((c) => {
            const active = c.id === tab;
            const Icon = c.icon;
            return (
              <button key={c.id} type="button" onClick={() => change(c.id)} className={clsx("flex items-center gap-3 rounded-2xl border p-3 text-left transition", active ? "border-navy-900 bg-navy-950 text-white shadow-raise" : "border-line bg-white hover:border-navy-300")}>
                <span className={clsx("flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", active ? "bg-sun-400 text-navy-950" : "bg-navy-50 text-navy-700")}><Icon className="h-[18px] w-[18px]" /></span>
                <span className="min-w-0">
                  <span className="block truncate text-[13px] font-bold">{c.label}</span>
                  <span className={clsx("block truncate text-[11.5px]", active ? "text-white/60" : "text-muted")}>{c.desc}</span>
                </span>
              </button>
            );
          })}
        </div>

        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex items-center gap-3">
            <IconTile icon={cat.icon} tone="yellow" size={44} />
            <div>
              <h1 className="text-[22px] font-extrabold tracking-[-0.025em]">{cat.label}</h1>
              <p className="text-[13px] text-muted">{cat.desc}</p>
            </div>
          </div>
          {!["utilizatori", "clienti", "backup"].includes(tab) && <button className="btn btn-primary" onClick={save}><CheckCircle2 className="h-4 w-4" /> Salvează modificările</button>}
        </div>

        {tab === "general" && <General />}
        {tab === "companie" && <Company />}
        {tab === "utilizatori" && <UsersPanel />}
        {tab === "clienti" && <ClientsPanel />}
        {tab === "categorii" && <Categories />}
        {tab === "um" && <Units />}
        {tab === "livrare" && <Delivery />}
        {tab === "financiar" && <Finance />}
        {tab === "documente" && <Documents />}
        {tab === "notificari" && <Notifications />}
        {tab === "aspect" && <Appearance />}
        {tab === "backup" && <Backup />}
      </PageContainer>
    </>
  );
}

function Section({ title, sub, children, aside }: { title: string; sub?: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <Card className="grid gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
      <div>
        <h3 className="text-[15px] font-bold">{title}</h3>
        {sub && <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{sub}</p>}
        {aside}
      </div>
      <div>{children}</div>
    </Card>
  );
}
function ToggleRow({ title, sub, initial = true }: { title: string; sub?: string; initial?: boolean }) {
  const [v, setV] = useState(initial);
  return (
    <div className="flex items-center justify-between gap-4 py-3">
      <div><p className="text-[13.5px] font-semibold">{title}</p>{sub && <p className="text-[12px] text-muted">{sub}</p>}</div>
      <Toggle checked={v} onChange={setV} label={title} />
    </div>
  );
}

function General() {
  return (
    <div className="space-y-5">
      <Section title="Preferințe regionale" sub="Se aplică tuturor utilizatorilor.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nume aplicație"><input className="input" defaultValue="un.print CRM" /></Field>
          <Field label="Fus orar"><select className="input" defaultValue="chisinau"><option value="chisinau">(GMT+02:00) Chișinău</option><option>(GMT+02:00) București</option></select></Field>
          <Field label="Monedă"><select className="input" defaultValue="MDL"><option value="MDL">MDL — leu moldovenesc</option><option>EUR — euro</option><option>RON — leu românesc</option></select></Field>
          <Field label="Format dată"><select className="input"><option>03.12.2026</option><option>03 dec. 2026</option><option>2026-12-03</option></select></Field>
          <Field label="Prima zi a săptămânii"><select className="input"><option>Luni</option><option>Duminică</option></select></Field>
          <Field label="Program atelier"><input className="input" defaultValue="Luni–Vineri 09:00–18:00, Sâmbătă 10:00–14:00" /></Field>
        </div>
      </Section>
      <Section title="Comenzi" sub="Valori implicite la crearea unei comenzi noi.">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Termen implicit (zile)"><input className="input" defaultValue="3" /></Field>
          <Field label="Avans implicit (%)"><input className="input" defaultValue="50" /></Field>
          <Field label="Responsabil implicit"><select className="input">{USERS.map((u) => <option key={u.id}>{u.name}</option>)}</select></Field>
        </div>
        <div className="mt-2 divide-y divide-line">
          <ToggleRow title="Descarcă automat materialele la finalizare" sub="Consumurile se scad din depozit când comanda devine „Finalizată”" />
          <ToggleRow title="Blochează editarea comenzilor închise" sub="Redeschiderea necesită motiv și se înregistrează în istoric" />
        </div>
      </Section>
    </div>
  );
}

function Company() {
  return (
    <div className="space-y-5">
      <Section title="Date firmă" sub="Apar pe fișele de comandă, oferte și rapoarte.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Denumire" className="sm:col-span-2"><input className="input" defaultValue="un.print SRL" /></Field>
          <Field label="IDNO"><input className="input" defaultValue="1024600054321" /></Field>
          <Field label="Cod TVA"><input className="input" defaultValue="0608123" /></Field>
          <Field label="Adresă" className="sm:col-span-2"><input className="input" defaultValue="str. Ismail 33, Chișinău, MD-2001" /></Field>
          <Field label="IBAN"><input className="input" defaultValue="MD24AG000225100013104168" /></Field>
          <Field label="Bancă"><input className="input" defaultValue="Moldova Agroindbank" /></Field>
          <Field label="Telefon"><input className="input" defaultValue="+373 22 123 456" /></Field>
          <Field label="Email"><input className="input" defaultValue="office@unprint.md" /></Field>
        </div>
      </Section>
      <Section title="Identitate vizuală" sub="Logo-ul folosit în aplicație și pe documente.">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-28 w-48 items-center justify-center rounded-2xl border border-line bg-white p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/brand/logo-full-sm.png")} alt="Logo un.print" className="max-h-full w-auto" />
          </div>
          <div className="flex h-28 w-48 items-center justify-center rounded-2xl bg-navy-950 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={asset("/brand/mascot-sm.png")} alt="Mascota un.print" className="max-h-full w-auto" />
          </div>
          <div className="space-y-2">
            <button className="btn btn-secondary"><Upload className="h-4 w-4" /> Încarcă logo nou</button>
            <p className="text-[12px] text-muted">PNG sau SVG, fundal transparent, min. 512 px</p>
          </div>
        </div>
        <Field label="Slogan" className="mt-4"><input className="input" defaultValue="O pată personalizată." /></Field>
      </Section>
    </div>
  );
}

const PERMS = ["Comenzi", "Servicii", "Depozit", "Rapoarte financiare", "Setări"];
const ROLES = [
  { name: "Administrator", users: 1, p: [3, 3, 3, 3, 3] },
  { name: "Producție", users: 1, p: [2, 1, 2, 0, 0] },
  { name: "Grafician DTP", users: 1, p: [2, 1, 0, 0, 0] },
  { name: "Vânzări / Front-office", users: 1, p: [3, 1, 1, 1, 0] },
  { name: "Gestionar depozit", users: 1, p: [1, 0, 3, 0, 0] },
];
const PL = ["—", "Vizualizare", "Editare", "Complet"];

function UsersPanel() {
  const ui = useUI();
  return (
    <div className="space-y-5">
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between p-5">
          <div><h3 className="card-title">Utilizatori</h3><p className="card-sub">{USERS.length} conturi · 4 active</p></div>
          <button className="btn btn-primary" onClick={() => ui.toast("Invitație trimisă", { text: "Utilizatorul va primi un email de activare." })}><UserPlus className="h-4 w-4" /> Invită utilizator</button>
        </div>
        <div className="overflow-x-auto border-t border-line">
          <table className="tbl min-w-[720px]">
            <thead><tr><th>Utilizator</th><th>Rol</th><th>Ultima activitate</th><th>Status</th><th className="text-right">Acțiuni</th></tr></thead>
            <tbody>
              {USERS.map((u) => (
                <tr key={u.id}>
                  <td><span className="flex items-center gap-3"><Avatar name={u.name} color={u.color} size={34} /><span><span className="block font-semibold">{u.name}</span><span className="block text-[12px] text-muted">{u.email}</span></span></span></td>
                  <td><Badge tone={u.role === "Administrator" ? "navy" : "slate"}>{u.role}</Badge></td>
                  <td className="text-muted">{u.lastSeen}</td>
                  <td>{u.active ? <Badge tone="green">Activ</Badge> : <Badge>Suspendat</Badge>}</td>
                  <td><div className="flex justify-end gap-1"><button className="btn btn-ghost btn-icon h-8 w-8" aria-label="Editează"><Pencil className="h-4 w-4" /></button>{u.role !== "Administrator" && <button className="btn btn-ghost btn-icon h-8 w-8 hover:text-rose-600" onClick={() => ui.open("confirmDelete", { entity: "utilizatorul", name: u.name })} aria-label="Șterge"><Trash2 className="h-4 w-4" /></button>}</div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="card overflow-hidden">
        <div className="flex items-center gap-3 p-5"><Shield className="h-5 w-5 text-navy-700" /><div><h3 className="card-title">Roluri și permisiuni</h3><p className="card-sub">Ce poate face fiecare rol în fiecare modul</p></div></div>
        <div className="overflow-x-auto border-t border-line">
          <table className="tbl min-w-[760px]">
            <thead><tr><th>Rol</th>{PERMS.map((p) => <th key={p}>{p}</th>)}</tr></thead>
            <tbody>
              {ROLES.map((r) => (
                <tr key={r.name}>
                  <td><p className="font-semibold">{r.name}</p><p className="text-[12px] text-muted">{r.users} utilizator</p></td>
                  {r.p.map((v, i) => (
                    <td key={i}><span className={clsx("badge", ["bg-slate-100 text-slate-400", "bg-sky-50 text-sky-700", "bg-amber-50 text-amber-700", "bg-emerald-50 text-emerald-700"][v])}>{PL[v]}</span></td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ClientsPanel() {
  const ui = useUI();
  const [q, setQ] = useState("");
  const list = CLIENTS.filter((c) => !q || `${c.name} ${c.phone}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <div className="space-y-5">
      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center">
          <div className="flex-1"><h3 className="card-title">Baza de clienți</h3><p className="card-sub">{CLIENTS.length} clienți · {CLIENTS.filter((c) => c.type === "PJ").length} persoane juridice</p></div>
          <div className="relative sm:w-64"><Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle" /><input className="input pl-10" placeholder="Caută client…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
          <button className="btn btn-primary" onClick={() => ui.open("newClient")}><UserPlus className="h-4 w-4" /> Client nou</button>
        </div>
        <div className="overflow-x-auto border-t border-line">
          <table className="tbl min-w-[760px]">
            <thead><tr><th>Client</th><th>Tip</th><th>Telefon</th><th>Localitate</th><th className="text-right">Comenzi</th><th className="text-right">Total</th><th /></tr></thead>
            <tbody>
              {list.map((c) => (
                <tr key={c.id}>
                  <td><span className="flex items-center gap-3"><Avatar name={c.name} size={32} color={c.type === "PJ" ? "bg-navy-800" : "bg-cyan"} /><span><span className="block font-semibold">{c.name}</span><span className="block text-[12px] text-muted">{c.email || "fără email"}</span></span></span></td>
                  <td><Badge tone={c.type === "PJ" ? "violet" : "sky"}>{c.type === "PJ" ? "Juridică" : "Fizică"}</Badge></td>
                  <td className="whitespace-nowrap">{c.phone}</td>
                  <td className="text-muted">{c.city}</td>
                  <td className="text-right num">{c.orders}</td>
                  <td className="text-right font-semibold num">{mdl(c.total)}</td>
                  <td><button className="btn btn-ghost btn-icon h-8 w-8" aria-label="Editează"><Pencil className="h-4 w-4" /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Section title="Câmpuri obligatorii" sub="La adăugarea unui client nou.">
        <div className="grid gap-3 sm:grid-cols-2">
          {["Nume Prenume / Denumire", "Telefon", "Email", "Adresă livrare", "IDNO (persoane juridice)", "Acord GDPR"].map((f, i) => <CheckboxRow key={f} label={f} initial={i !== 2 && i !== 3} />)}
        </div>
      </Section>
    </div>
  );
}
function CheckboxRow({ label, initial }: { label: string; initial: boolean }) {
  const [v, setV] = useState(initial);
  return <div className="rounded-xl border border-line p-3"><Checkbox checked={v} onChange={setV} label={label} /></div>;
}

function Categories() {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card>
        <div className="mb-4 flex items-center justify-between"><h3 className="card-title">Categorii servicii</h3><button className="btn btn-secondary btn-sm"><Plus className="h-4 w-4" /> Adaugă</button></div>
        <ul className="divide-y divide-line rounded-2xl border border-line">
          {SERVICE_CATEGORIES.map((c) => (
            <li key={c.id} className="flex items-center gap-3 px-4 py-3"><span className={clsx("h-3 w-3 rounded-full", c.color)} /><span className="flex-1 text-[13.5px] font-semibold">{c.name}</span><button className="btn btn-ghost btn-icon h-8 w-8" aria-label="Editează"><Pencil className="h-4 w-4" /></button></li>
          ))}
        </ul>
      </Card>
      <Card>
        <div className="mb-4 flex items-center justify-between"><h3 className="card-title">Categorii materiale</h3><button className="btn btn-secondary btn-sm"><Plus className="h-4 w-4" /> Adaugă</button></div>
        <ul className="divide-y divide-line rounded-2xl border border-line">
          {MATERIAL_CATEGORIES.map((c) => (
            <li key={c} className="flex items-center gap-3 px-4 py-3"><Tags className="h-4 w-4 text-subtle" /><span className="flex-1 text-[13.5px] font-semibold">{c}</span><button className="btn btn-ghost btn-icon h-8 w-8" aria-label="Editează"><Pencil className="h-4 w-4" /></button></li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

function Units() {
  const units = [["buc", "Bucată", "Număr întreg"], ["m²", "Metru pătrat", "2 zecimale"], ["ml", "Metru liniar", "2 zecimale"], ["foaie", "Foaie", "Număr întreg"], ["coală", "Coală SRA3", "Număr întreg"], ["set", "Set", "Număr întreg"], ["L", "Litru", "2 zecimale"], ["kg", "Kilogram", "3 zecimale"]];
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between p-5"><div><h3 className="card-title">Unități de măsură</h3><p className="card-sub">Folosite în servicii, materiale și comenzi</p></div><button className="btn btn-secondary btn-sm"><Plus className="h-4 w-4" /> Unitate nouă</button></div>
      <div className="overflow-x-auto border-t border-line">
        <table className="tbl min-w-[520px]">
          <thead><tr><th>Simbol</th><th>Denumire</th><th>Precizie</th><th>Status</th><th /></tr></thead>
          <tbody>{units.map(([s, n, p]) => <tr key={s}><td className="font-bold">{s}</td><td>{n}</td><td className="text-muted">{p}</td><td><Badge tone="green">Activă</Badge></td><td className="text-right"><button className="btn btn-ghost btn-icon h-8 w-8" aria-label="Editează"><Pencil className="h-4 w-4" /></button></td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

function Delivery() {
  const methods = [
    { n: "Ridicare din atelier", d: "str. Ismail 33, Chișinău", p: 0, on: true },
    { n: "Curier – Chișinău", d: "Livrare în 24 h", p: 40, on: true },
    { n: "Curier – raioane", d: "Livrare în 1–2 zile prin Nova Poshta", p: 65, on: true },
    { n: "Livrare proprie (mare format)", d: "Bannere, roll-up, montaj", p: 150, on: false },
  ];
  return (
    <Section title="Metode de livrare" sub="Disponibile la crearea comenzii. Tariful se adaugă automat ca cheltuială suplimentară.">
      <div className="space-y-2">
        {methods.map((m) => (
          <div key={m.n} className="flex flex-wrap items-center gap-4 rounded-2xl border border-line p-4">
            <IconTile icon={Truck} tone="sky" size={38} />
            <div className="min-w-0 flex-1"><p className="text-[13.5px] font-bold">{m.n}</p><p className="text-[12px] text-muted">{m.d}</p></div>
            <div className="relative w-28"><input className="input h-9 pr-11 text-right num" defaultValue={m.p} /><span className="absolute top-1/2 right-2.5 -translate-y-1/2 text-[11px] font-semibold text-muted">MDL</span></div>
            <ToggleInline initial={m.on} />
          </div>
        ))}
      </div>
      <Field label="Livrare gratuită pentru comenzi peste" className="mt-4 max-w-xs"><input className="input" defaultValue="1.000 MDL" /></Field>
    </Section>
  );
}
function ToggleInline({ initial }: { initial: boolean }) {
  const [v, setV] = useState(initial);
  return <Toggle checked={v} onChange={setV} />;
}

function Finance() {
  const total = GENERAL_EXPENSES.reduce((s, e) => s + e.amount, 0);
  return (
    <div className="space-y-5">
      <Section title="Taxe și prețuri" sub="Valori folosite în calculul prețurilor și al profitului.">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Cota TVA standard"><select className="input" defaultValue="20"><option value="20">20%</option><option>8%</option><option>0% (neplătitor)</option></select></Field>
          <Field label="Adaos comercial implicit"><input className="input" defaultValue="60%" /></Field>
          <Field label="Cost manoperă / oră"><input className="input" defaultValue="85 MDL" /></Field>
        </div>
        <div className="mt-2 divide-y divide-line">
          <ToggleRow title="Prețurile serviciilor includ TVA" />
          <ToggleRow title="Calculează profitul operațional lunar" sub="Profit direct din comenzi minus cheltuielile generale ale lunii" />
        </div>
      </Section>
      <Section title="Cheltuieli generale lunare" sub="Costuri fixe care nu țin de o comandă anume." aside={<p className="mt-4 rounded-xl bg-navy-50 p-3 text-[13px]">Total lunar: <b className="num">{mdl(total)}</b></p>}>
        <ul className="divide-y divide-line rounded-2xl border border-line">
          {GENERAL_EXPENSES.map((e) => (
            <li key={e.name} className="flex items-center gap-3 px-4 py-3">
              <div className="min-w-0 flex-1"><p className="truncate text-[13.5px] font-semibold">{e.name}</p><p className="text-[12px] text-muted">{e.category} · {e.recurring ? "recurentă lunar" : "variabilă"}</p></div>
              <span className="font-bold num">{amount(e.amount)} MDL</span>
              <button className="btn btn-ghost btn-icon h-8 w-8" aria-label="Editează"><Pencil className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
        <button className="btn btn-secondary btn-sm mt-3"><Plus className="h-4 w-4" /> Adaugă cheltuială generală</button>
      </Section>
    </div>
  );
}

function Documents() {
  const series = [["Comenzi", "#", "00129", "#00129"], ["Aprovizionări", "AP-", "0044", "AP-0044"], ["Inventare", "INV-", "013", "INV-013"], ["Oferte de preț", "OF-", "0211", "OF-0211"], ["Fișe de lucru", "FL-", "00129", "FL-00129"]];
  return (
    <Section title="Serii și numerotare" sub="Numărul următor se generează automat. Modifică doar la început de an fiscal.">
      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="tbl min-w-[560px]">
          <thead><tr><th>Document</th><th>Prefix</th><th>Următorul număr</th><th>Previzualizare</th></tr></thead>
          <tbody>{series.map(([d, p, n, prev]) => <tr key={d}><td className="font-semibold">{d}</td><td><input className="input input-sm w-24" defaultValue={p} /></td><td><input className="input input-sm w-28 num" defaultValue={n} /></td><td><Badge tone="navy">{prev}</Badge></td></tr>)}</tbody>
        </table>
      </div>
      <div className="mt-2 divide-y divide-line">
        <ToggleRow title="Resetează numerotarea la 1 ianuarie" initial={false} />
        <ToggleRow title="Afișează QR cod pe fișa comenzii" sub="Scanare rapidă din atelier pentru schimbarea statusului" />
      </div>
    </Section>
  );
}

function Notifications() {
  const rows = ["Comandă nouă", "Schimbare status comandă", "Termen depășit", "Stoc sub pragul minim", "Material epuizat", "Aprovizionare recepționată", "Raport lunar"];
  const [m, setM] = useState<Record<string, boolean>>({});
  const key = (r: string, c: string) => `${r}-${c}`;
  const val = (r: string, c: string, i: number) => m[key(r, c)] ?? (c === "app" || (c === "email" && i % 2 === 0) || (c === "push" && i < 5));
  return (
    <Section title="Canale de notificare" sub="Alege cum primești fiecare tip de eveniment. SMS-urile către clienți se configurează separat.">
      <div className="overflow-x-auto rounded-2xl border border-line">
        <table className="tbl min-w-[520px]">
          <thead><tr><th>Eveniment</th><th className="text-center">În aplicație</th><th className="text-center">Email</th><th className="text-center">Push (PWA)</th><th className="text-center">SMS</th></tr></thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r}>
                <td className="font-semibold">{r}</td>
                {["app", "email", "push", "sms"].map((c) => (
                  <td key={c} className="text-center"><input type="checkbox" className="h-[18px] w-[18px] accent-navy-900" checked={c === "sms" ? !!m[key(r, c)] : val(r, c, i)} onChange={(e) => setM((x) => ({ ...x, [key(r, c)]: e.target.checked }))} aria-label={`${r} ${c}`} /></td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-2 divide-y divide-line">
        <ToggleRow title="Notifică automat clientul când comanda e gata" sub="SMS: „Comanda #00128 este gata de ridicare. un.print”" />
        <ToggleRow title="Rezumat zilnic pe email la 08:30" initial={false} />
      </div>
    </Section>
  );
}

function Appearance() {
  const [theme, setTheme] = useState<"light" | "dark" | "system">("light");
  const [density, setDensity] = useState<"comfort" | "compact">("comfort");
  return (
    <div className="space-y-5">
      <Section title="Temă" sub="Tema întunecată este în pregătire pentru versiunea următoare.">
        <div className="grid gap-3 sm:grid-cols-3">
          {([["light", Sun, "Luminoasă"], ["dark", Moon, "Întunecată"], ["system", Monitor, "Ca sistemul"]] as const).map(([v, Icon, l]) => (
            <button key={v} type="button" onClick={() => setTheme(v)} className={clsx("rounded-2xl border p-3 text-left transition", theme === v ? "border-navy-900 ring-2 ring-navy-900/10" : "border-line hover:border-navy-300")}>
              <div className={clsx("mb-3 h-20 rounded-xl p-2", v === "dark" ? "bg-navy-950" : v === "system" ? "bg-gradient-to-r from-canvas from-50% to-navy-950 to-50%" : "bg-canvas")}>
                <div className="h-3 rounded bg-navy-900" />
                <div className="mt-2 flex gap-1.5"><div className="h-8 flex-1 rounded bg-white/90" /><div className="h-8 flex-1 rounded bg-white/90" /></div>
              </div>
              <span className="flex items-center gap-2 text-[13px] font-semibold"><Icon className="h-4 w-4" />{l}</span>
            </button>
          ))}
        </div>
      </Section>
      <Section title="Densitate și limbă">
        <div className="grid gap-4 sm:grid-cols-2">
          <div><span className="label">Densitate tabele</span><Segmented value={density} onChange={setDensity} options={[{ value: "comfort", label: "Confortabilă" }, { value: "compact", label: "Compactă" }]} /></div>
          <Field label="Limba interfeței"><div className="relative"><Languages className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-subtle" /><select className="input pl-10"><option>Română</option><option>Русский</option><option>English</option></select></div></Field>
        </div>
      </Section>
    </div>
  );
}

function Backup() {
  const ui = useUI();
  const [running, setRunning] = useState(false);
  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-3">
        <Card><p className="text-[12px] font-semibold text-muted">Ultimul backup</p><p className="mt-1 text-[18px] font-extrabold">Azi, 03:00</p><Badge tone="green" className="mt-2">Reușit · 48 MB</Badge></Card>
        <Card><p className="text-[12px] font-semibold text-muted">Frecvență</p><p className="mt-1 text-[18px] font-extrabold">Zilnic, 03:00</p><p className="mt-2 text-[12px] text-muted">Păstrare 30 de zile</p></Card>
        <Card><p className="text-[12px] font-semibold text-muted">Spațiu folosit</p><p className="mt-1 text-[18px] font-extrabold">{n0(1.4 * 1000)} MB / 10 GB</p><p className="mt-2 text-[12px] text-muted">14% din spațiul disponibil</p></Card>
      </div>
      <Section title="Backup manual" sub="Creează o copie completă a bazei de date acum.">
        <button className="btn btn-dark" disabled={running} onClick={() => { setRunning(true); setTimeout(() => { setRunning(false); ui.toast("Backup creat", { text: "unprint-backup-2026-12-03.zip · 48 MB" }); }, 1400); }}>
          <CloudUpload className="h-4 w-4" /> {running ? "Se creează backup…" : "Creează backup acum"}
        </button>
        <ul className="mt-4 divide-y divide-line rounded-2xl border border-line">
          {["03 dec. 2026, 03:00", "02 dec. 2026, 03:00", "01 dec. 2026, 03:00"].map((d) => (
            <li key={d} className="flex items-center gap-3 px-4 py-3 text-[13px]"><DatabaseBackup className="h-4 w-4 text-subtle" /><span className="flex-1">{d}</span><span className="text-muted">47–48 MB</span><button className="btn btn-ghost btn-sm" onClick={() => ui.toast("Backup descărcat")}><Download className="h-4 w-4" /> Descarcă</button></li>
          ))}
        </ul>
      </Section>
      <Section title="Export date" sub="Descarcă datele în format Excel pentru contabilitate sau migrare.">
        <div className="grid gap-2 sm:grid-cols-2">
          {["Comenzi și linii de comandă", "Clienți", "Servicii și prețuri", "Materiale și stocuri", "Mișcări de stoc", "Cheltuieli"].map((x, i) => <CheckboxRow key={x} label={x} initial={i < 3} />)}
        </div>
        <button className="btn btn-primary mt-4" onClick={() => ui.toast("export-unprint.xlsx descărcat")}><FileText className="h-4 w-4" /> Exportă selecția (.xlsx)</button>
      </Section>
    </div>
  );
}
