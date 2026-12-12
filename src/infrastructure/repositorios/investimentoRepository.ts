// InvestimentoRepository com Supabase (tabelas investments e investment_entries).

import type { SupabaseClient } from "@supabase/supabase-js";
import { centavosParaReais } from "@/domain/dinheiro";
import type { Ativo, NovoAtivo, NovoMovimento } from "@/domain/investimento";
import type { InvestimentoRepository } from "@/domain/repositorios";
import { ativoDoBanco, type LinhaInvestimento } from "@/infrastructure/supabase/mapeamento";

export class SupabaseInvestimentoRepository implements InvestimentoRepository {
  constructor(private readonly db: SupabaseClient) {}

  async listar(): Promise<Ativo[]> {
    const { data, error } = await this.db
      .from("investments")
      .select("id, name, asset_type, institution, investment_entries(id, entry_date, kind, amount)")
      .order("name");
    if (error) throw new Error(error.message);
    return ((data ?? []) as LinhaInvestimento[]).map(ativoDoBanco);
  }

  async cadastrar(espacoId: string, a: NovoAtivo): Promise<void> {
    const { error } = await this.db
      .from("investments")
      .insert({ household_id: espacoId, name: a.nome, asset_type: a.tipo, institution: a.instituicao });
    if (error) throw new Error(error.message);
  }

  async registrarMovimento(espacoId: string, m: NovoMovimento): Promise<void> {
    const { error } = await this.db.from("investment_entries").insert({
      household_id: espacoId,
      investment_id: m.ativoId,
      entry_date: m.data,
      kind: m.tipo,
      amount: centavosParaReais(m.valor),
    });
    if (error) throw new Error(error.message);
  }

  async excluirMovimento(movimentoId: string): Promise<void> {
    const { error } = await this.db.from("investment_entries").delete().eq("id", movimentoId);
    if (error) throw new Error(error.message);
  }
}
