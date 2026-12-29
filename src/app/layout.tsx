import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

// Fonte servida pelo próprio site (o Next.js baixa no build; nada é instalado).
const texto = Inter({ subsets: ["latin"], variable: "--fonte-texto", display: "swap" });

export const metadata: Metadata = {
  title: "cogna-fin",
  description: "Metas, dívidas, despesas e investimentos em um só espaço",
  // Ícone e nome quando o app é instalado no iPhone (Safari → Adicionar à Tela de Início).
  appleWebApp: { capable: true, title: "cogna-fin", statusBarStyle: "black" },
  icons: { icon: "/icon-192.png", apple: "/apple-touch-icon.png" },
};

export const viewport: Viewport = { themeColor: "#171a30", colorScheme: "dark", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={texto.variable}>
      <body>{children}</body>
    </html>
  );
}
