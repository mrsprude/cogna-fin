// DividaRepository com Supabase. A RLS do banco garante que só vêm as dívidas do espaço.

import type { SupabaseClient } from "@supabase/supabase-js";
import { centavosParaReais } from "@/domain/dinheiro";
import type { Divida, NovaDivida, Renegociacao } from "@/domain/divida";
import type { DividaRepository } from "@/domain/repositorios";
import { dividaDoBanco, type LinhaDivida } from "@/infrastructure/supabase/mapeamento";

export class SupabaseDividaRepository implements DividaRepository {
  constructor(private readonly db: SupabaseClient) {}

  async listar(): Promise<Divida[]> {
    const { data, error } = await this.db
      .from("debts")
      .select("*, debt_negotiations(*, debt_installments(*))")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return ((data ?? []) as LinhaDivida[]).map(dividaDoBanco);
  }

  async cadastrar(espacoId: string, d: NovaDivida): Promise<void> {
    const { error } = await this.db.from("debts").insert({
      household_id: espacoId,
      creditor: d.credor,
      description: d.descricao,
      original_amount: centavosParaReais(d.valorOriginal),
    });
    if (error) throw new Error(error.message);
  }

  async renegociar(r: Renegociacao): Promise<void> {
    const { error } = await this.db.rpc("renegotiate_debt", {
      p_debt_id: r.dividaId,
      p_mode: r.modo,
      p_total: centavosParaReais(r.total),
      p_count: r.modo === "lump_sum" ? 1 : r.quantidadeParcelas,
      p_first_due: r.primeiroVencimento,
      p_notes: r.observacoes,
    });
    if (error) throw new Error(error.message);
  }

  async marcarParcelaPaga(parcelaId: string, data: string): Promise<void> {
    const { error } = await this.db.from("debt_installments").update({ paid_at: data }).eq("id", parcelaId);
    if (error) throw new Error(error.message);
  }

  async marcarQuitada(dividaId: string): Promise<void> {
    const { error } = await this.db.from("debts").update({ status: "paid" }).eq("id", dividaId);
    if (error) throw new Error(error.message);
  }
}
