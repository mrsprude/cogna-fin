"use client";

// Menu das telas internas: coluna à esquerda no computador, barra no topo no celular.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { InstalarApp } from "./InstalarApp";

const ITENS = [
  { href: "/painel", rotulo: "Painel" },
  { href: "/dividas", rotulo: "Dívidas" },
  { href: "/categorias", rotulo: "Categorias" },
  { href: "/investimentos", rotulo: "Investimentos" },
  { href: "/metas", rotulo: "Metas" },
  { href: "/mesadas", rotulo: "Mesadas" },
  { href: "/convite", rotulo: "Convidar" },
];

export function MenuLateral() {
  const caminho = usePathname();
  return (
    <aside className="sidebar">
      <span className="brand">cogna-fin</span>
      <nav aria-label="Menu principal">
        {ITENS.map((item) => {
          const ativo = caminho === item.href || caminho.startsWith(item.href + "/");
          return (
            <Link key={item.href} href={item.href} className={ativo ? "ativo" : undefined} aria-current={ativo ? "page" : undefined}>
              {item.rotulo}
            </Link>
          );
        })}
      </nav>
      <InstalarApp />
      <form action="/auth/signout" method="post" className="sair">
        <button className="ghost" type="submit">Sair</button>
      </form>
    </aside>
  );
}
