import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "un.print CRM",
    short_name: "un.print",
    description: "Comenzi, producție, depozit și rapoarte pentru un.print.",
    start_url: "/",
    display: "standalone",
    background_color: "#f5f6fa",
    theme_color: "#0a132d",
    lang: "ro",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Comandă nouă", url: "/comenzi/noua" },
      { name: "Comenzi", url: "/comenzi" },
      { name: "Depozit", url: "/depozit" },
    ],
  };
}
