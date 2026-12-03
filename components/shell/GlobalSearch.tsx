"use client";

import clsx from "clsx";
import { ArrowRight, Boxes, Layers, Search, ShoppingBag, User, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { CLIENTS, MATERIALS, ORDERS, SERVICES, orderTotal } from "@/lib/data";
import { mdl } from "@/lib/format";
import { StatusBadge } from "@/components/ui/primitives";

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

function useResults(q: string) {
  return useMemo(() => {
    const t = norm(q.trim());
    if (!t) return null;
    return {
      orders: ORDERS.filter((o) => norm(`${o.nr} ${o.client} ${o.items.map((i) => i.label).join(" ")}`).includes(t)).slice(0, 4),
      clients: CLIENTS.filter((c) => norm(`${c.name} ${c.contact} ${c.phone}`).includes(t)).slice(0, 3),
      services: SERVICES.filter((s) => norm(`${s.name} ${s.category}`).includes(t)).slice(0, 3),
      materials: MATERIALS.filter((m) => norm(`${m.name} ${m.code}`).includes(t)).slice(0, 3),
    };
  }, [q]);
}

function Results({ q, onPick }: { q: string; onPick: (href: string) => void }) {
  const r = useResults(q);
  if (!r)
    return (
      <div className="p-4">
        <p className="px-1 pb-2 text-[11px] font-bold tracking-wide text-subtle uppercase">Căutări rapide</p>
        <div className="flex flex-wrap gap-2">
          {["#00128", "Maria Rusu", "Roll-up", "Hârtie", "Căni"].map((s) => (
            <span key={s} className="chip">{s}</span>
          ))}
        </div>
        <p className="mt-4 px-1 text-[12px] text-muted">Caută după nr. comandă, client, telefon, serviciu sau material.</p>
      </div>
    );
  const total = r.orders.length + r.clients.length + r.services.length + r.materials.length;
  if (!total) return <p className="p-6 text-center text-[13px] text-muted">Niciun rezultat pentru „{q}”.</p>;
  const Group = ({ title, icon: Icon, children }: { title: string; icon: typeof Search; children: React.ReactNode }) => (
    <div className="px-2 pt-2">
      <p className="flex items-center gap-1.5 px-2 pb-1 text-[11px] font-bold tracking-wide text-subtle uppercase">
        <Icon className="h-3.5 w-3.5" /> {title}
      </p>
      {children}
    </div>
  );
  const Row = ({ href, children }: { href: string; children: React.ReactNode }) => (
    <button type="button" onClick={() => onPick(href)} className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-navy-50">
      {children}
      <ArrowRight className="ml-auto h-4 w-4 text-subtle opacity-0 group-hover:opacity-100" />
    </button>
  );
  return (
    <div className="max-h-[60dvh] overflow-y-auto pb-2">
      {r.orders.length > 0 && (
        <Group title="Comenzi" icon={ShoppingBag}>
          {r.orders.map((o) => (
            <Row key={o.id} href={`/comenzi/${o.id}`}>
              <span className="w-16 text-[13px] font-bold text-cyan">{o.nr}</span>
              <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{o.client}</span>
              <span className="hidden text-[12px] text-muted sm:inline num">{mdl(orderTotal(o))}</span>
              <StatusBadge status={o.status} />
            </Row>
          ))}
        </Group>
      )}
      {r.clients.length > 0 && (
        <Group title="Clienți" icon={User}>
          {r.clients.map((c) => (
            <Row key={c.id} href="/setari?tab=clienti">
              <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{c.name}</span>
              <span className="text-[12px] text-muted">{c.phone}</span>
            </Row>
          ))}
        </Group>
      )}
      {r.services.length > 0 && (
        <Group title="Servicii" icon={Layers}>
          {r.services.map((s) => (
            <Row key={s.id} href="/servicii">
              <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{s.name}</span>
              <span className="text-[12px] text-muted">{s.category}</span>
            </Row>
          ))}
        </Group>
      )}
      {r.materials.length > 0 && (
        <Group title="Depozit" icon={Boxes}>
          {r.materials.map((m) => (
            <Row key={m.id} href="/depozit">
              <span className="w-16 text-[12px] font-semibold text-muted">{m.code}</span>
              <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{m.name}</span>
              <span className="text-[12px] text-muted num">{m.stock.toLocaleString("ro-RO")} {m.unit}</span>
            </Row>
          ))}
        </Group>
      )}
    </div>
  );
}

/** Desktop search field with a dropdown panel. Ctrl/⌘+K focuses it. */
export function HeaderSearch({ className }: { className?: string }) {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        input.current?.focus();
        setOpen(true);
      }
      if (e.key === "Escape") {
        setOpen(false);
        input.current?.blur();
      }
    };
    const onDoc = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onDoc);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onDoc);
    };
  }, []);

  return (
    <div ref={ref} className={clsx("relative", className)}>
      <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-white/50" />
      <input
        ref={input}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => setOpen(true)}
        placeholder="Caută în sistem…"
        className="h-10 w-full rounded-xl border border-white/10 bg-white/[0.07] pr-14 pl-10 text-[13px] text-white placeholder:text-white/45 transition outline-none hover:bg-white/10 focus:border-white/25 focus:bg-white/[0.12]"
      />
      <span className="pointer-events-none absolute top-1/2 right-3 flex -translate-y-1/2 gap-1">
        <span className="kbd">Ctrl</span>
        <span className="kbd">K</span>
      </span>
      {open && (
        <div className="absolute top-full right-0 z-[60] mt-2 w-[440px] animate-pop-in overflow-hidden rounded-2xl border border-line bg-white text-ink shadow-raise">
          <Results
            q={q}
            onPick={(href) => {
              setOpen(false);
              setQ("");
              router.push(href);
            }}
          />
        </div>
      )}
    </div>
  );
}

/** Full screen search for phones / compact header. */
export function SearchOverlay({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const router = useRouter();
  return (
    <div className="fixed inset-0 z-[85] flex flex-col bg-white animate-fade-in sm:bg-navy-950/55 sm:p-6 sm:pt-[12vh]">
      <div className="flex flex-col overflow-hidden bg-white sm:mx-auto sm:w-full sm:max-w-[560px] sm:animate-pop-in sm:rounded-3xl sm:shadow-pop">
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <Search className="h-5 w-5 text-muted" />
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Caută comenzi, clienți, servicii…" className="h-10 flex-1 bg-transparent text-[15px] outline-none placeholder:text-subtle" />
          <button type="button" onClick={onClose} className="btn btn-ghost btn-icon rounded-full" aria-label="Închide căutarea">
            <X className="h-5 w-5" />
          </button>
        </div>
        <Results
          q={q}
          onPick={(href) => {
            onClose();
            router.push(href);
          }}
        />
      </div>
      <button type="button" aria-label="Închide" className="hidden flex-1 sm:block" onClick={onClose} />
    </div>
  );
}
