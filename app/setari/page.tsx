import { Suspense } from "react";
import { UrlTabView } from "@/components/views/UrlTabView";
import { SettingsView } from "@/components/views/SettingsView";

export const metadata = { title: "Setări" };

export default function Page() {
  return (
    <Suspense fallback={<SettingsView />}>
      <UrlTabView view="setari" />
    </Suspense>
  );
}
