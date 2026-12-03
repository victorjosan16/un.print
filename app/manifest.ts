import type { MetadataRoute } from "next";
import { asset } from "@/lib/base";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "un.print CRM",
    short_name: "un.print",
    description: "Comenzi, producție, depozit și rapoarte pentru un.print.",
    start_url: asset("/"),
    display: "standalone",
    background_color: "#f5f6fa",
    theme_color: "#0a132d",
    lang: "ro",
    icons: [
      { src: asset("/icon-192.png"), sizes: "192x192", type: "image/png" },
      { src: asset("/icon-512.png"), sizes: "512x512", type: "image/png" },
      { src: asset("/icon-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Comandă nouă", url: asset("/comenzi/noua") },
      { name: "Comenzi", url: asset("/comenzi") },
      { name: "Depozit", url: asset("/depozit") },
    ],
  };
}
