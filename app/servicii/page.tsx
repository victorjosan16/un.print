import { ServicesView } from "@/components/views/ServicesView";

export const metadata = { title: "Servicii" };

export default async function Page({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return <ServicesView initialTab={tab} />;
}
