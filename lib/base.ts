/** Prefixul de publicare (ex. "/un.print" pe GitHub Pages); gol în dezvoltare. */
export const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
export const asset = (p: string) => `${BASE}${p}`;
