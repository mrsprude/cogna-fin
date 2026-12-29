"use client";

// Tela do Painel. No celular, uma coluna: o quadro Hoje, gráfico, contas a pagar, lançamentos
// e detalhes. No computador, os lançamentos vão para a coluna da direita.

import { useState } from "react";
import { Cabecalho } from "@/presentation/Cabecalho";
import { hojeISO } from "@/presentation/format";
import { FiltroPeriodo } from "./FiltroPeriodo";
import { FormLancamento } from "./FormLancamento";
import { GraficoPrincipal } from "./GraficoPrincipal";
import { ListaLancamentos } from "./ListaLancamentos";
import { tituloDoPeriodo } from "./periodo";
import { QuadroContasAPagar } from "./QuadroContasAPagar";
import { QuadroHoje } from "./QuadroHoje";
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
      <Cabecalho titulo="Painel" novo={{ rotulo: "Novo lançamento", aberto: lancando, onAlternar: () => setLancando(!lancando) }} />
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
      <QuadroHoje
        contas={p.contas}
        dividas={p.dividas}
        gastosHoje={p.gastosHoje}
        feitas={p.feitas}
        categorias={p.categorias}
        usuarioId={usuarioId}
        falhou={p.erro !== null}
        lancar={p.lancar}
        marcarTarefa={p.marcarTarefa}
        desfazerTarefa={p.desfazerTarefa}
      />
      <FiltroPeriodo pedido={p.pedido} onMudar={p.setPedido} />
      <div className="painel-grade">
        <GraficoPrincipal resumo={p.resumo} titulo={titulo} falhou={p.erro !== null} />
        <QuadroContasAPagar contas={p.contas.filter((l) => l.data > hojeISO())} categorias={p.categorias} onPagar={p.pagar} />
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
