// LancamentoRepository com Supabase. A RLS garante que só aparecem e só mudam
// lançamentos do espaço de quem está logado.

import type { SupabaseClient } from "@supabase/supabase-js";
import type { EdicaoLancamento, Lancamento, NovoLancamento, SituacaoLancamento } from "@/domain/lancamento";
import type { LancamentoRepository } from "@/domain/repositorios";
import {
  edicaoParaBanco,
  lancamentoDoBanco,
  lancamentoParaBanco,
  type LinhaLancamento,
} from "@/infrastructure/supabase/mapeamento";

const COLUNAS = "id, type, amount, occurred_on, category_id, allowance_id, description, paid_by, payment_status";
const NAO_ENCONTRADO = "Lançamento não encontrado. Ele pode ter sido removido; recarregue a página.";

export class SupabaseLancamentoRepository implements LancamentoRepository {
  constructor(private readonly db: SupabaseClient) {}

  async criar(espacoId: string, l: NovoLancamento): Promise<void> {
    const { error } = await this.db.from("transactions").insert(lancamentoParaBanco(espacoId, l));
    if (error) throw new Error(error.message);
  }

  async listar(inicio: string, fim: string): Promise<Lancamento[]> {
    const { data, error } = await this.db
      .from("transactions")
      .select(COLUNAS)
      .gte("occurred_on", inicio)
      .lte("occurred_on", fim)
      .order("occurred_on", { ascending: false })
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data as LinhaLancamento[]).map(lancamentoDoBanco);
  }

  async listarEmAberto(): Promise<Lancamento[]> {
    const { data, error } = await this.db
      .from("transactions")
      .select(COLUNAS)
      .eq("type", "expense")
      .neq("payment_status", "paid")
      .order("occurred_on");
    if (error) throw new Error(error.message);
    return (data as LinhaLancamento[]).map(lancamentoDoBanco);
  }

  async mudarSituacao(id: string, situacao: SituacaoLancamento): Promise<void> {
    const { data, error } = await this.db.from("transactions").update({ payment_status: situacao }).eq("id", id).select("id");
    if (error) throw new Error(error.message);
    if (!data || data.length === 0) throw new Error(NAO_ENCONTRADO);
  }

  async atualizar(id: string, edicao: EdicaoLancamento): Promise<void> {
    // .select() devolve as linhas alteradas: nenhuma = não existe (ou não é deste espaço).
    const { data, error } = await this.db.from("transactions").update(edicaoParaBanco(edicao)).eq("id", id).select("id");
    if (error) throw new Error(error.message);
    if (!data || data.length === 0) throw new Error(NAO_ENCONTRADO);
  }

  async remover(id: string): Promise<void> {
    const { data, error } = await this.db.from("transactions").delete().eq("id", id).select("id");
    if (error) throw new Error(error.message);
    if (!data || data.length === 0) throw new Error(NAO_ENCONTRADO);
  }
}
