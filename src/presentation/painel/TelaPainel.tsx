"use client";

// Tela do Painel. No celular, uma coluna: gráfico, contas a pagar, lançamentos
// e detalhes. No computador, os lançamentos vão para a coluna da direita.

import { useState } from "react";
import { Icone } from "@/presentation/Icone";
import { FiltroPeriodo } from "./FiltroPeriodo";
import { FormLancamento } from "./FormLancamento";
import { GraficoPrincipal } from "./GraficoPrincipal";
import { ListaLancamentos } from "./ListaLancamentos";
import { tituloDoPeriodo } from "./periodo";
import { QuadroContasAPagar } from "./QuadroContasAPagar";
import { ResumoPeriodo } from "./ResumoPeriodo";
import { type RepositoriosPainel, usePainel } from "./usePainel";

type Props = { repos: RepositoriosPainel; espacoId: string | null; usuarioId: string | null };

export function TelaPainel({ repos, espacoId, usuarioId }: Props) {
  const p = usePainel(repos, espacoId);
  const [lancando, setLancando] = useState(false);
  const titulo = tituloDoPeriodo(p.pedido);

  function novo() {
    setLancando(true);
    window.scrollTo({ top: 0 });
  }

  return (
    <>
      <header className="topo">
        <h1>Painel</h1>
        <button
          type="button"
          className="redondo"
          aria-expanded={lancando}
          aria-label={lancando ? "Fechar novo lançamento" : "Novo lançamento"}
          onClick={() => setLancando(!lancando)}
        >
          <Icone nome={lancando ? "fechar" : "adicionar"} tamanho={22} />
        </button>
      </header>
      {p.erro && <p className="error" role="alert">{p.erro}</p>}
      {lancando && (
        <FormLancamento
          categorias={p.categorias}
          mesadas={p.mesadas}
          usuarioId={usuarioId}
          onLancar={p.lancar}
          onCriarCategoria={p.novaCategoria}
        />
      )}
      <FiltroPeriodo pedido={p.pedido} onMudar={p.setPedido} />
      <div className="painel-grade">
        <GraficoPrincipal resumo={p.resumo} titulo={titulo} falhou={p.erro !== null} />
        <QuadroContasAPagar contas={p.contas} categorias={p.categorias} onPagar={p.pagar} />
        <ListaLancamentos
          titulo={titulo}
          falhou={p.erro !== null}
          onNovo={novo}
          mesesNoPeriodo={p.pedido.tipo === "year" ? 12 : p.pedido.tipo === "semester" ? 6 : 1}
          lancamentos={p.lancamentos}
          categorias={p.categorias}
          mesadas={p.mesadas}
          onEditar={p.editar}
          onRemover={p.remover}
          onPagar={p.pagar}
        />
        {p.resumo && <ResumoPeriodo resumo={p.resumo} titulo={titulo} />}
      </div>
    </>
  );
}
