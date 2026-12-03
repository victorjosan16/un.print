import { Suspense } from "react";
import { UrlTabView } from "@/components/views/UrlTabView";
import { WarehouseView } from "@/components/views/WarehouseView";

export const metadata = { title: "Depozit" };

export default function Page() {
  return (
    <Suspense fallback={<WarehouseView />}>
      <UrlTabView view="depozit" />
    </Suspense>
  );
}
