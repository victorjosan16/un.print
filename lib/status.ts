export type OrderStatus = "noua" | "in_lucru" | "finalizata" | "livrata" | "inchisa";

export const ORDER_STATUS: Record<
  OrderStatus,
  { label: string; short: string; badge: string; dot: string; tile: string; icon: string }
> = {
  noua: { label: "Nouă", short: "Noi", badge: "bg-sky-50 text-sky-700 ring-1 ring-inset ring-sky-200", dot: "bg-sky-500", tile: "bg-sky-50 text-sky-700", icon: "text-sky-600" },
  in_lucru: { label: "În lucru", short: "În lucru", badge: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200", dot: "bg-amber-500", tile: "bg-amber-50 text-amber-700", icon: "text-amber-600" },
  finalizata: { label: "Finalizată", short: "Finalizate", badge: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200", dot: "bg-emerald-500", tile: "bg-emerald-50 text-emerald-700", icon: "text-emerald-600" },
  livrata: { label: "Livrată", short: "Livrate", badge: "bg-violet-50 text-violet-700 ring-1 ring-inset ring-violet-200", dot: "bg-violet-500", tile: "bg-violet-50 text-violet-700", icon: "text-violet-600" },
  inchisa: { label: "Închisă", short: "Închise", badge: "bg-slate-100 text-slate-600 ring-1 ring-inset ring-slate-200", dot: "bg-slate-400", tile: "bg-slate-100 text-slate-600", icon: "text-slate-500" },
};

export const STATUS_FLOW: OrderStatus[] = ["noua", "in_lucru", "finalizata", "livrata", "inchisa"];

export type StockStatus = "ok" | "scazut" | "aproape" | "epuizat";
export const STOCK_STATUS: Record<StockStatus, { label: string; badge: string }> = {
  ok: { label: "Disponibil", badge: "bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200" },
  aproape: { label: "Aproape epuizat", badge: "bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200" },
  scazut: { label: "Stoc redus", badge: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200" },
  epuizat: { label: "Epuizat", badge: "bg-rose-600 text-white" },
};

export type Priority = "normala" | "urgenta" | "express";
export const PRIORITY: Record<Priority, { label: string; badge: string }> = {
  normala: { label: "Normală", badge: "bg-navy-50 text-navy-600 ring-1 ring-inset ring-navy-100" },
  urgenta: { label: "Urgentă", badge: "bg-orange-50 text-orange-700 ring-1 ring-inset ring-orange-200" },
  express: { label: "Express", badge: "bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200" },
};
