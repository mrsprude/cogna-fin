// MesadaRepository com Supabase (tabela allowances). A RLS garante que só
// aparecem e só mudam mesadas do espaço de quem está logado.

import type { SupabaseClient } from "@supabase/supabase-js";
import { centavosParaReais } from "@/domain/dinheiro";
import type { Mesada, NovaMesada } from "@/domain/mesada";
import type { MesadaRepository } from "@/domain/repositorios";
import { type LinhaMesada, mesadaDoBanco } from "@/infrastructure/supabase/mapeamento";

const NAO_ENCONTRADA = "Mesada não encontrada. Ela pode ter sido removida; recarregue a página.";

export class SupabaseMesadaRepository implements MesadaRepository {
  constructor(private readonly db: SupabaseClient) {}

  async listar(): Promise<Mesada[]> {
    const { data, error } = await this.db.from("allowances").select("id, person_name, monthly_amount, active");
    if (error) throw new Error(error.message);
    return ((data ?? []) as LinhaMesada[]).map(mesadaDoBanco);
  }

  async criar(espacoId: string, m: NovaMesada): Promise<void> {
    const { error } = await this.db
      .from("allowances")
      .insert({ household_id: espacoId, person_name: m.pessoa, monthly_amount: centavosParaReais(m.valorMensal) });
    if (error) throw new Error(error.message);
  }

  editar(id: string, m: NovaMesada): Promise<void> {
    return this.atualizar(id, { person_name: m.pessoa, monthly_amount: centavosParaReais(m.valorMensal) });
  }

  definirAtiva(id: string, ativa: boolean): Promise<void> {
    return this.atualizar(id, { active: ativa });
  }

  async remover(id: string): Promise<void> {
    // Os gastos ligados a ela continuam como despesas comuns (allowance_id vira null no banco).
    const { data, error } = await this.db.from("allowances").delete().eq("id", id).select("id");
    if (error) throw new Error(error.message);
    if (!data || data.length === 0) throw new Error(NAO_ENCONTRADA);
  }

  private async atualizar(id: string, campos: Record<string, unknown>): Promise<void> {
    const { data, error } = await this.db.from("allowances").update(campos).eq("id", id).select("id");
    if (error) throw new Error(error.message);
    if (!data || data.length === 0) throw new Error(NAO_ENCONTRADA);
  }
}
