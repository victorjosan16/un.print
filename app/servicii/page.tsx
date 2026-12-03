import { Suspense } from "react";
import { UrlTabView } from "@/components/views/UrlTabView";
import { ServicesView } from "@/components/views/ServicesView";

export const metadata = { title: "Servicii" };

export default function Page() {
  return (
    <Suspense fallback={<ServicesView />}>
      <UrlTabView view="servicii" />
    </Suspense>
  );
}
