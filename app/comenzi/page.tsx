import { Suspense } from "react";
import { UrlTabView } from "@/components/views/UrlTabView";
import { OrdersView } from "@/components/views/OrdersView";

export const metadata = { title: "Comenzi" };

export default function Page() {
  return (
    <Suspense fallback={<OrdersView />}>
      <UrlTabView view="comenzi" />
    </Suspense>
  );
}
