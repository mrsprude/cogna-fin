// Manifesto do app instalável (PWA). O Next.js serve em /manifest.webmanifest
// e coloca o link no <head> sozinho.

import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "cogna-fin",
    short_name: "cogna-fin",
    description: "Metas, dívidas, despesas e investimentos do casal em um só espaço",
    lang: "pt-BR",
    start_url: "/painel",
    scope: "/",
    display: "standalone",
    background_color: "#faf8f5",
    theme_color: "#2f6f62",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
