"use client";

import clsx from "clsx";
import { ChevronRight, Eye, MoreHorizontal, Pencil, Printer, RefreshCcw, Lock, RotateCcw, Trash2, FileDown } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SERVICES, orderTotal, userById, type Order } from "@/lib/data";
import { amount } from "@/lib/format";
import { STATUS_FLOW } from "@/lib/status";
import { Dropdown } from "@/components/ui/Dropdown";
import { Avatar, ServiceIcon, StatusBadge } from "@/components/ui/primitives";
import { useUI } from "@/components/ui/ui-context";

export const kindOf = (o: Order) => SERVICES.find((s) => s.id === o.items[0]?.serviceId)?.kind ?? "flyer";

export function itemsSummary(o: Order) {
  const first = o.items[0]!;
  return { text: `${first.label}, ${first.qty.toLocaleString("ro-RO")} ${first.unit}`, more: o.items.length - 1 };
}

export function Deadline({ o }: { o: Order }) {
  return (
    <span
      className={clsx(
        "inline-flex items-center gap-1.5 text-[13px] whitespace-nowrap",
        o.deadlineState === "late" ? "font-semibold text-rose-600" : o.deadlineState === "today" ? "font-semibold text-amber-600" : "text-ink",
      )}
    >
      {o.deadlineState === "late" && <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />}
      {o.deadlineState === "today" ? "Azi" : o.deadline}
      {o.deadlineState === "late" && <span className="text-[11px] font-medium">întârziată</span>}
    </span>
  );
}

export function OrderActions({ o }: { o: Order }) {
  const ui = useUI();
  const router = useRouter();
  const next = STATUS_FLOW[Math.min(STATUS_FLOW.indexOf(o.status) + 1, STATUS_FLOW.length - 1)];
  return (
    <div className="flex items-center justify-end gap-0.5">
      <button type="button" className="btn btn-ghost btn-icon h-8 w-8" onClick={() => ui.open("orderDetails", { id: o.id })} aria-label="Previzualizare">
        <Eye className="h-[17px] w-[17px]" />
      </button>
      <Dropdown
        width={230}
        trigger={({ toggle }) => (
          <button type="button" className="btn btn-ghost btn-icon h-8 w-8" onClick={toggle} aria-label="Mai multe acțiuni">
            <MoreHorizontal className="h-[17px] w-[17px]" />
          </button>
        )}
        items={[
          { label: "Deschide comanda", icon: Pencil, onClick: () => router.push(`/comenzi/${o.id}`) },
          ...(o.status !== "inchisa" ? [{ label: "Schimbă statusul", icon: RefreshCcw, onClick: () => ui.open("confirmStatus", { nr: o.nr, from: o.status, to: next }) }] : []),
          { label: "Printează fișa", icon: Printer, onClick: () => ui.toast("Fișa comenzii trimisă la imprimantă", { tone: "info" }) },
          { label: "Export PDF", icon: FileDown, onClick: () => ui.toast(`comanda-${o.id}.pdf descărcat`) },
          { divider: true },
          o.status === "inchisa"
            ? { label: "Redeschide comanda", icon: RotateCcw, onClick: () => ui.open("reopenOrder", { nr: o.nr }) }
            : { label: "Închide comanda", icon: Lock, onClick: () => ui.open("closeOrder", { nr: o.nr, total: orderTotal(o), profit: orderTotal(o) * 0.38 }) },
          { label: "Șterge", icon: Trash2, danger: true, onClick: () => ui.open("confirmDelete", { entity: "comanda", name: o.nr }) },
        ]}
      />
    </div>
  );
}

/** Mobile list representation of an order. */
export function OrderCard({ o }: { o: Order }) {
  const s = itemsSummary(o);
  const owner = userById(o.owner);
  return (
    <Link href={`/comenzi/${o.id}`} className="flex gap-3 px-4 py-3.5 transition active:bg-navy-50">
      <ServiceIcon kind={kindOf(o)} size={40} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[13px] font-bold text-cyan">{o.nr}</span>
          <StatusBadge status={o.status} />
        </div>
        <p className="mt-1 truncate text-[14px] font-semibold">{o.client}</p>
        <p className="truncate text-[12.5px] text-muted">
          {s.text}
          {s.more > 0 && ` +${s.more}`}
        </p>
        <div className="mt-2 flex items-center justify-between">
          <span className="flex items-center gap-2 text-[12px] text-muted">
            <Avatar name={owner.name} color={owner.color} size={20} /> Termen <Deadline o={o} />
          </span>
          <span className="text-[14px] font-bold num">{amount(orderTotal(o))} MDL</span>
        </div>
      </div>
      <ChevronRight className="mt-1 h-4 w-4 shrink-0 self-center text-subtle" />
    </Link>
  );
}
