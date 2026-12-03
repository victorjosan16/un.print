import { WarehouseView } from "@/components/views/WarehouseView";

export const metadata = { title: "Depozit" };

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return <WarehouseView initialTab={tab} />;
}
