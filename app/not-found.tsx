import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex max-w-md flex-col items-center px-6 py-24 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/mascot-sm.png" alt="" className="h-32 w-auto" />
      <h1 className="mt-6 text-[24px] font-extrabold">Pagina nu a fost găsită</h1>
      <p className="mt-2 text-[14px] text-muted">Se pare că pata asta a ieșit din chenar. Verifică adresa sau revino la Dashboard.</p>
      <Link href="/" className="btn btn-primary mt-6">Înapoi la Dashboard</Link>
    </main>
  );
}
