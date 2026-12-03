import { SettingsView } from "@/components/views/SettingsView";

export const metadata = { title: "Setări" };

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return <SettingsView initialTab={tab} />;
}
