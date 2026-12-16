import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import "./globals.css";

// Fontes servidas pelo próprio site (o Next.js baixa no build; nada é instalado).
const texto = Inter({ subsets: ["latin"], variable: "--fonte-texto", display: "swap" });
const titulo = Fraunces({ subsets: ["latin"], variable: "--fonte-titulo", display: "swap" });

export const metadata: Metadata = {
  title: "cogna-fin",
  description: "Metas, dívidas, despesas e investimentos em um só espaço",
  // Ícone e nome quando o app é instalado no iPhone (Safari → Adicionar à Tela de Início).
  appleWebApp: { capable: true, title: "cogna-fin", statusBarStyle: "default" },
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#2f6f62" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${texto.variable} ${titulo.variable}`}>
      <body>{children}</body>
    </html>
  );
}
