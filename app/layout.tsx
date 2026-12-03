import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/shell/AppShell";
import { asset } from "@/lib/base";

export const metadata: Metadata = {
  title: { default: "un.print CRM", template: "%s · un.print CRM" },
  description: "CRM / mini-ERP pentru tipografie și produse personalizate — comenzi, producție, depozit și rapoarte.",
  applicationName: "un.print CRM",
  appleWebApp: { capable: true, title: "un.print", statusBarStyle: "black-translucent" },
  icons: { icon: asset("/favicon.png"), apple: asset("/apple-touch-icon.png") },
};

export const viewport: Viewport = {
  themeColor: "#0a132d",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ro">
      <body>
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
