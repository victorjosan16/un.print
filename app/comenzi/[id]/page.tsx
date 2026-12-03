import { notFound } from "next/navigation";
import { ORDERS, orderById } from "@/lib/data";
import { OrderDetailView } from "@/components/views/OrderDetailView";

export function generateStaticParams() {
  return ORDERS.map((o) => ({ id: o.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return { title: `Comanda #${id}` };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = orderById(id);
  if (!order) notFound();
  return <OrderDetailView order={order} />;
}
