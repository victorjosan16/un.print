import { ReportsView } from "@/components/views/ReportsView";

export const metadata = { title: "Rapoarte" };

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return <ReportsView initialTab={tab} />;
}
