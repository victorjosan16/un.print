"use client";

import { useSearchParams } from "next/navigation";
import { OrdersView } from "./OrdersView";
import { ReportsView } from "./ReportsView";
import { ServicesView } from "./ServicesView";
import { SettingsView } from "./SettingsView";
import { WarehouseView } from "./WarehouseView";

export const TAB_VIEWS = {
  comenzi: OrdersView,
  servicii: ServicesView,
  depozit: WarehouseView,
  rapoarte: ReportsView,
  setari: SettingsView,
};

/** Citește ?tab= în browser, ca paginile să poată fi exportate static. */
export function UrlTabView({ view }: { view: keyof typeof TAB_VIEWS }) {
  const tab = useSearchParams().get("tab") ?? undefined;
  const View = TAB_VIEWS[view];
  return <View initialTab={tab} />;
}
