import { Suspense } from "react";
import { UrlTabView } from "@/components/views/UrlTabView";
import { ReportsView } from "@/components/views/ReportsView";

export const metadata = { title: "Rapoarte" };

export default function Page() {
  return (
    <Suspense fallback={<ReportsView />}>
      <UrlTabView view="rapoarte" />
    </Suspense>
  );
}
