import { ChartColumn, House, Layers, Settings, ShoppingBag, Warehouse, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; icon: LucideIcon; mobile: boolean };

/** Structura fixă a meniului principal. */
export const MAIN_NAV: NavItem[] = [
  { href: "/", label: "Dashboard", icon: House, mobile: true },
  { href: "/comenzi", label: "Comenzi", icon: ShoppingBag, mobile: true },
  { href: "/servicii", label: "Servicii", icon: Layers, mobile: true },
  { href: "/depozit", label: "Depozit", icon: Warehouse, mobile: true },
  { href: "/rapoarte", label: "Rapoarte", icon: ChartColumn, mobile: true },
  { href: "/setari", label: "Setări", icon: Settings, mobile: false },
];

export const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));
