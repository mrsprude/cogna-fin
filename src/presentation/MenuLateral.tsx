"use client";

// Navegação das telas internas. No celular: barra fixa embaixo com 4 telas e
// "Mais", que abre o resto. No computador: menu lateral com tudo. O CSS decide
// qual das duas aparece.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icone, type NomeIcone } from "./Icone";
import { InstalarApp } from "./InstalarApp";

type Item = { href: string; rotulo: string; icone: NomeIcone };

const PRINCIPAIS: Item[] = [
  { href: "/painel", rotulo: "Painel", icone: "painel" },
  { href: "/dividas", rotulo: "Dívidas", icone: "dividas" },
  { href: "/investimentos", rotulo: "Investimentos", icone: "investimentos" },
  { href: "/metas", rotulo: "Metas", icone: "metas" },
];
const OUTRAS: Item[] = [
  { href: "/categorias", rotulo: "Categorias", icone: "categorias" },
  { href: "/mesadas", rotulo: "Mesadas", icone: "mesadas" },
  { href: "/convite", rotulo: "Convidar", icone: "convidar" },
];

export function MenuLateral() {
  const caminho = usePathname();
  const [maisAberto, setMaisAberto] = useState(false);
  const botaoMais = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!maisAberto) return;
    const aoTeclar = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMaisAberto(false);
      botaoMais.current?.focus();
    };
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [maisAberto]);

  const estaEm = (href: string) => caminho === href || caminho.startsWith(href + "/");
  const link = (item: Item, tamanho?: number) => (
    <Link
      key={item.href}
      href={item.href}
      className={estaEm(item.href) ? "ativo" : undefined}
      aria-current={estaEm(item.href) ? "page" : undefined}
      onClick={() => setMaisAberto(false)}
    >
      <Icone nome={item.icone} tamanho={tamanho} />
      <span>{item.rotulo}</span>
    </Link>
  );

  return (
    <>
      <aside className="sidebar">
        <Link href="/painel" className="marca-app" aria-label="cogna-fin, ir para o Painel">
          <span className="marca-logo" aria-hidden="true">cf</span>
          <span className="marca-textos">
            <span className="marca-nome">cogna-fin</span>
            <span className="marca-sub">Finanças do casal</span>
          </span>
        </Link>
        <nav aria-label="Menu principal">{[...PRINCIPAIS, ...OUTRAS].map((i) => link(i))}</nav>
        <div className="sidebar-rodape">
          <InstalarApp />
          <Sair />
        </div>
      </aside>

      {maisAberto && <div className="fundo-mais" onClick={() => setMaisAberto(false)} />}
      {/* Fica montado mesmo fechado, para não perder o aviso de "pode instalar" do navegador. */}
      <div id="menu-mais" className="painel-mais" hidden={!maisAberto}>
        {OUTRAS.map((i) => link(i))}
        <InstalarApp />
        <Sair />
      </div>
      <nav className="barra-inferior" aria-label="Menu principal">
        {PRINCIPAIS.map((i) => link(i, 22))}
        <button
          ref={botaoMais}
          type="button"
          className={maisAberto || OUTRAS.some((i) => estaEm(i.href)) ? "ativo" : undefined}
          aria-expanded={maisAberto}
          aria-controls="menu-mais"
          onClick={() => setMaisAberto(!maisAberto)}
        >
          <Icone nome="mais" tamanho={22} />
          <span>Mais</span>
        </button>
      </nav>
    </>
  );
}

function Sair() {
  return (
    <form action="/auth/signout" method="post">
      <button className="ghost" type="submit">
        <Icone nome="sair" tamanho={16} />
        Sair
      </button>
    </form>
  );
}
