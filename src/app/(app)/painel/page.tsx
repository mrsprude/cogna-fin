"use client";

// Rota /painel: só monta as peças. O resumo vem da função Python; as regras
// ficam em src/domain e src/application; a tela em src/presentation/painel.

import { useMemo } from "react";
import { ApiResumoRepository } from "@/infrastructure/api/resumoApi";
import { SupabaseCategoriaRepository } from "@/infrastructure/repositorios/categoriaRepository";
import { SupabaseEspacoRepository } from "@/infrastructure/repositorios/espacoRepository";
import { SupabaseLancamentoRepository } from "@/infrastructure/repositorios/lancamentoRepository";
import { SupabaseMesadaRepository } from "@/infrastructure/repositorios/mesadaRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { CardsPeriodo, tituloDoPeriodo } from "@/presentation/painel/CardsPeriodo";
import { FiltroPeriodo } from "@/presentation/painel/FiltroPeriodo";
import { FormLancamento } from "@/presentation/painel/FormLancamento";
import { ListaLancamentos } from "@/presentation/painel/ListaLancamentos";
import { QuadroContasAPagar } from "@/presentation/painel/QuadroContasAPagar";
import { ResumoPeriodo } from "@/presentation/painel/ResumoPeriodo";
import { type RepositoriosPainel, usePainel } from "@/presentation/painel/usePainel";
import { MESES_POR_EXTENSO } from "@/presentation/format";
import { useEspaco } from "@/presentation/useEspaco";

export default function PainelPage() {
  const { repos, espacoRepo } = useMemo(() => {
    const db = createClient();
    const repos: RepositoriosPainel = {
      resumo: new ApiResumoRepository(db),
      categorias: new SupabaseCategoriaRepository(db),
      lancamentos: new SupabaseLancamentoRepository(db),
      mesadas: new SupabaseMesadaRepository(db),
    };
    return { repos, espacoRepo: new SupabaseEspacoRepository(db) };
  }, []);
  const { espacoId, usuarioId } = useEspaco(espacoRepo);
  const { pedido, setPedido, resumos, resumo, categorias, mesadas, lancamentos, contas, erro, lancar, novaCategoria, editar, remover, pagar } =
    usePainel(repos, espacoId);

  return (
    <>
      <header className="cabecalho">
        <div>
          <span className="eyebrow">Painel</span>
          <h1>Finanças de {MESES_POR_EXTENSO[pedido.mes - 1]} de {pedido.ano}</h1>
        </div>
        <FiltroPeriodo pedido={pedido} onMudar={setPedido} />
      </header>
      {erro && <p className="error">{erro}</p>}
      <QuadroContasAPagar contas={contas} categorias={categorias} onPagar={pagar} />
      <section className="destaque" aria-label="Resumo por período">
        <span className="eyebrow destaque-rotulo">Resumo do período · clique num card para ver os detalhes</span>
        <CardsPeriodo pedido={pedido} resumos={resumos} onEscolher={(tipo) => setPedido({ ...pedido, tipo })} />
      </section>
      {resumo && <ResumoPeriodo resumo={resumo} titulo={tituloDoPeriodo(pedido.tipo, pedido)} />}
      <FormLancamento categorias={categorias} mesadas={mesadas} usuarioId={usuarioId} onLancar={lancar} onCriarCategoria={novaCategoria} />
      <ListaLancamentos
        titulo={tituloDoPeriodo(pedido.tipo, pedido)}
        mesesNoPeriodo={pedido.tipo === "year" ? 12 : pedido.tipo === "semester" ? 6 : 1}
        lancamentos={lancamentos}
        categorias={categorias}
        mesadas={mesadas}
        onEditar={editar}
        onRemover={remover}
        onPagar={pagar}
      />
    </>
  );
}
