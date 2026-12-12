import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "cogna-fin",
  description: "Metas, dívidas, despesas e investimentos em um só espaço",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
