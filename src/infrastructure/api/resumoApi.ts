// ResumoRepository que chama a função Python GET /api/summary com o token do
// usuário logado (a função repassa o token ao Supabase, e a RLS vale).

import type { SupabaseClient } from "@supabase/supabase-js";
import { reaisParaCentavos } from "@/domain/dinheiro";
import type { ResumoRepository } from "@/domain/repositorios";
import type { PedidoResumo, Resumo } from "@/domain/resumo";

/** Formato JSON devolvido por api/summary.py (valores em reais). */
export type RespostaResumo = {
  income: number;
  expense: number;
  balance: number;
  debt_installments: number;
  by_month: { month: string; label: string; income: number; expense: number; balance: number }[];
  by_category: { name: string; total: number; budget: number | null }[];
};

export function resumoDaApi(r: RespostaResumo): Resumo {
  return {
    receitas: reaisParaCentavos(r.income),
    despesas: reaisParaCentavos(r.expense),
    saldo: reaisParaCentavos(r.balance),
    parcelasDividas: reaisParaCentavos(r.debt_installments),
    porMes: r.by_month.map((m) => ({
      mes: m.month,
      rotulo: m.label,
      receitas: reaisParaCentavos(m.income),
      despesas: reaisParaCentavos(m.expense),
      saldo: reaisParaCentavos(m.balance),
    })),
    porCategoria: r.by_category.map((c) => ({
      nome: c.name,
      total: reaisParaCentavos(c.total),
      teto: c.budget === null ? null : reaisParaCentavos(c.budget),
    })),
  };
}

export class ApiResumoRepository implements ResumoRepository {
  constructor(private readonly db: SupabaseClient) {}

  async buscar(p: PedidoResumo): Promise<Resumo | null> {
    const { data } = await this.db.auth.getSession();
    const token = data.session?.access_token;
    if (!token) return null;
    const qs = new URLSearchParams({
      period: p.tipo,
      year: String(p.ano),
      month: String(p.mes),
      semester: String(p.semestre),
    });
    const res = await fetch(`/api/summary?${qs}`, { headers: { Authorization: `Bearer ${token}` } });
    const json = await res.json();
    if (!res.ok) throw new Error(json.error ?? "Erro ao carregar o resumo");
    return resumoDaApi(json as RespostaResumo);
  }
}
