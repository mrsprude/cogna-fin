// LancamentoRepository com Supabase.

import type { SupabaseClient } from "@supabase/supabase-js";
import type { NovoLancamento } from "@/domain/lancamento";
import type { LancamentoRepository } from "@/domain/repositorios";
import { lancamentoParaBanco } from "@/infrastructure/supabase/mapeamento";

export class SupabaseLancamentoRepository implements LancamentoRepository {
  constructor(private readonly db: SupabaseClient) {}

  async criar(espacoId: string, l: NovoLancamento): Promise<void> {
    const { error } = await this.db.from("transactions").insert(lancamentoParaBanco(espacoId, l));
    if (error) throw new Error(error.message);
  }
}
