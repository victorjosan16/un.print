import { OrdersView } from "@/components/views/OrdersView";

export const metadata = { title: "Comenzi" };

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return <OrdersView initialTab={tab} />;
}
