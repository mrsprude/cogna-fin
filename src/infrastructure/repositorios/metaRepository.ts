// MetaRepository com Supabase (tabela goals). A RLS garante que só aparecem
// e só mudam metas do espaço de quem está logado.

import type { SupabaseClient } from "@supabase/supabase-js";
import { type Centavos, centavosParaReais } from "@/domain/dinheiro";
import type { EdicaoMeta, Meta, NovaMeta, StatusMeta } from "@/domain/meta";
import type { MetaRepository } from "@/domain/repositorios";
import { edicaoMetaParaBanco, type LinhaMeta, metaDoBanco, novaMetaParaBanco } from "@/infrastructure/supabase/mapeamento";

const NAO_ENCONTRADA = "Meta não encontrada. Ela pode ter sido removida; recarregue a página.";

export class SupabaseMetaRepository implements MetaRepository {
  constructor(private readonly db: SupabaseClient) {}

  async listar(ano: number): Promise<Meta[]> {
    const { data, error } = await this.db
      .from("goals")
      .select("id, year, title, kind, target_amount, current_amount, due_date, status, notes")
      .eq("year", ano);
    if (error) throw new Error(error.message);
    return ((data ?? []) as LinhaMeta[]).map(metaDoBanco);
  }

  async criar(espacoId: string, meta: NovaMeta): Promise<void> {
    const { error } = await this.db.from("goals").insert(novaMetaParaBanco(espacoId, meta));
    if (error) throw new Error(error.message);
  }

  editar(id: string, edicao: EdicaoMeta): Promise<void> {
    return this.atualizar(id, edicaoMetaParaBanco(edicao));
  }

  atualizarValor(id: string, valorAtual: Centavos): Promise<void> {
    return this.atualizar(id, { current_amount: centavosParaReais(valorAtual) });
  }

  mudarStatus(id: string, status: StatusMeta): Promise<void> {
    return this.atualizar(id, { status });
  }

  async remover(id: string): Promise<void> {
    const { data, error } = await this.db.from("goals").delete().eq("id", id).select("id");
    if (error) throw new Error(error.message);
    if (!data || data.length === 0) throw new Error(NAO_ENCONTRADA);
  }

  /** .select() devolve as linhas alteradas: nenhuma = não existe (ou não é deste espaço). */
  private async atualizar(id: string, campos: Record<string, unknown>): Promise<void> {
    const { data, error } = await this.db.from("goals").update(campos).eq("id", id).select("id");
    if (error) throw new Error(error.message);
    if (!data || data.length === 0) throw new Error(NAO_ENCONTRADA);
  }
}
