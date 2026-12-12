"use client";

// Rota /painel: só monta as peças. O resumo vem da função Python; as regras
// ficam em src/domain e src/application; a tela em src/presentation/painel.

import { useMemo } from "react";
import { ApiResumoRepository } from "@/infrastructure/api/resumoApi";
import { SupabaseCategoriaRepository } from "@/infrastructure/repositorios/categoriaRepository";
import { SupabaseLancamentoRepository } from "@/infrastructure/repositorios/lancamentoRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { useHousehold } from "@/lib/useHousehold";
import { FiltroPeriodo } from "@/presentation/painel/FiltroPeriodo";
import { FormLancamento } from "@/presentation/painel/FormLancamento";
import { ResumoPeriodo } from "@/presentation/painel/ResumoPeriodo";
import { type RepositoriosPainel, usePainel } from "@/presentation/painel/usePainel";

export default function PainelPage() {
  const { householdId, userId } = useHousehold();
  const repos = useMemo<RepositoriosPainel>(() => {
    const db = createClient();
    return {
      resumo: new ApiResumoRepository(db),
      categorias: new SupabaseCategoriaRepository(db),
      lancamentos: new SupabaseLancamentoRepository(db),
    };
  }, []);
  const { pedido, setPedido, resumo, categorias, erro, lancar, novaCategoria } = usePainel(repos, householdId);

  return (
    <>
      <h1>Painel</h1>
      <FiltroPeriodo pedido={pedido} onMudar={setPedido} />
      {erro && <p className="error">{erro}</p>}
      {resumo && <ResumoPeriodo resumo={resumo} />}
      <FormLancamento categorias={categorias} usuarioId={userId} onLancar={lancar} onCriarCategoria={novaCategoria} />
    </>
  );
}
