"use client";

// Menu das telas internas: coluna à esquerda no computador, barra no topo no celular.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icone, type NomeIcone } from "./Icone";
import { InstalarApp } from "./InstalarApp";

const ITENS: { href: string; rotulo: string; icone: NomeIcone }[] = [
  { href: "/painel", rotulo: "Painel", icone: "painel" },
  { href: "/dividas", rotulo: "Dívidas", icone: "dividas" },
  { href: "/categorias", rotulo: "Categorias", icone: "categorias" },
  { href: "/investimentos", rotulo: "Investimentos", icone: "investimentos" },
  { href: "/metas", rotulo: "Metas", icone: "metas" },
  { href: "/mesadas", rotulo: "Mesadas", icone: "mesadas" },
  { href: "/convite", rotulo: "Convidar", icone: "convidar" },
];

export function MenuLateral() {
  const caminho = usePathname();
  return (
    <aside className="sidebar">
      <Link href="/painel" className="marca-app" aria-label="cogna-fin, ir para o Painel">
        <span className="marca-logo" aria-hidden="true">cf</span>
        <span className="marca-textos">
          <span className="marca-nome">cogna-fin</span>
          <span className="marca-sub">Finanças do casal</span>
        </span>
      </Link>
      <nav aria-label="Menu principal">
        {ITENS.map((item) => {
          const ativo = caminho === item.href || caminho.startsWith(item.href + "/");
          return (
            <Link key={item.href} href={item.href} className={ativo ? "ativo" : undefined} aria-current={ativo ? "page" : undefined}>
              <Icone nome={item.icone} />
              <span>{item.rotulo}</span>
            </Link>
          );
        })}
      </nav>
      <div className="sidebar-rodape">
        <InstalarApp />
        <form action="/auth/signout" method="post" className="sair">
          <button className="ghost" type="submit">
            <Icone nome="sair" tamanho={16} />
            Sair
          </button>
        </form>
      </div>
    </aside>
  );
}
