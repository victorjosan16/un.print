const money = new Intl.NumberFormat("ro-RO", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const int = new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 0 });
const dec = new Intl.NumberFormat("ro-RO", { maximumFractionDigits: 2 });

/** 48500 → "48.500,00 MDL" */
export const mdl = (v: number) => `${money.format(v)} MDL`;
/** 245730 → "245.730,00" */
export const amount = (v: number) => money.format(v);
export const n0 = (v: number) => int.format(v);
export const n2 = (v: number) => dec.format(v);
export const pct = (v: number, digits = 1) =>
  `${v > 0 ? "+" : ""}${v.toLocaleString("ro-RO", { minimumFractionDigits: digits, maximumFractionDigits: digits })}%`;
/** 245730 → "245,7k" */
export const compact = (v: number) =>
  v >= 1000 ? `${(v / 1000).toLocaleString("ro-RO", { maximumFractionDigits: 1 })}k` : n0(v);

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
