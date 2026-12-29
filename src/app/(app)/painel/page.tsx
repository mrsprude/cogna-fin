"use client";

// Rota /painel: só monta as peças. O resumo vem da função Python; as regras
// ficam em src/domain e src/application; a tela em src/presentation/painel.

import { useMemo } from "react";
import { ApiResumoRepository } from "@/infrastructure/api/resumoApi";
import { SupabaseCategoriaRepository } from "@/infrastructure/repositorios/categoriaRepository";
import { SupabaseDividaRepository } from "@/infrastructure/repositorios/dividaRepository";
import { SupabaseEspacoRepository } from "@/infrastructure/repositorios/espacoRepository";
import { SupabaseLancamentoRepository } from "@/infrastructure/repositorios/lancamentoRepository";
import { SupabaseMesadaRepository } from "@/infrastructure/repositorios/mesadaRepository";
import { createClient } from "@/infrastructure/supabase/client";
import { TelaPainel } from "@/presentation/painel/TelaPainel";
import type { RepositoriosPainel } from "@/presentation/painel/usePainel";
import { useEspaco } from "@/presentation/useEspaco";

export default function PainelPage() {
  const { repos, espacoRepo } = useMemo(() => {
    const db = createClient();
    const repos: RepositoriosPainel = {
      resumo: new ApiResumoRepository(db),
      categorias: new SupabaseCategoriaRepository(db),
      lancamentos: new SupabaseLancamentoRepository(db),
      mesadas: new SupabaseMesadaRepository(db),
      dividas: new SupabaseDividaRepository(db),
    };
    return { repos, espacoRepo: new SupabaseEspacoRepository(db) };
  }, []);
  const { espacoId, usuarioId } = useEspaco(espacoRepo);

  return <TelaPainel repos={repos} espacoId={espacoId} usuarioId={usuarioId} />;
}
