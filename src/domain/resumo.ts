// Resumo financeiro de um período, como a tela usa. O cálculo é feito pela
// função Python (backend/domain/resumo.py); aqui só os tipos, em centavos.

import type { Centavos } from "./dinheiro";

export type TipoPeriodo = "month" | "semester" | "year";

export type PedidoResumo = { tipo: TipoPeriodo; ano: number; mes: number; semestre: number };

export type ResumoMes = { mes: string; rotulo: string; receitas: Centavos; despesas: Centavos; saldo: Centavos };
export type ResumoCategoria = { nome: string; total: Centavos; teto: Centavos | null };

export type Resumo = {
  receitas: Centavos;
  despesas: Centavos;
  saldo: Centavos;
  parcelasDividas: Centavos;
  porMes: ResumoMes[];
  porCategoria: ResumoCategoria[];
};

/** Porcentagem do teto já gasta, limitada a 100 (para a barra). */
export function percentualDoTeto(c: ResumoCategoria): number {
  return c.teto ? Math.min(100, (c.total / c.teto) * 100) : 0;
}

export function passouDoTeto(c: ResumoCategoria): boolean {
  return c.teto !== null && c.teto > 0 && c.total > c.teto;
}

/** Soma do que foi gasto nas categorias que têm teto, e a soma desses tetos. */
export function usoDosTetos(categorias: ResumoCategoria[]): { gasto: Centavos; teto: Centavos } {
  const comTeto = categorias.filter((c) => c.teto !== null && c.teto > 0);
  return {
    gasto: comTeto.reduce((s, c) => s + c.total, 0),
    teto: comTeto.reduce((s, c) => s + (c.teto ?? 0), 0),
  };
}

/** Quanto das receitas foi gasto (sem receitas e com despesas: conta como 100%+). */
export function fracaoGasta(receitas: number, despesas: number): number {
  if (receitas > 0) return despesas / receitas;
  return despesas > 0 ? 2 : 0;
}

/** Primeiro e último dia ("AAAA-MM-DD") do período pedido; o semestre segue o mês. */
export function intervaloDoPeriodo(p: Pick<PedidoResumo, "tipo" | "ano" | "mes">): { inicio: string; fim: string } {
  let primeiro = p.mes;
  let ultimo = p.mes;
  if (p.tipo === "year") [primeiro, ultimo] = [1, 12];
  else if (p.tipo === "semester") [primeiro, ultimo] = p.mes <= 6 ? [1, 6] : [7, 12];
  const diasNoMes = new Date(Date.UTC(p.ano, ultimo, 0)).getUTCDate();
  const dois = (n: number) => String(n).padStart(2, "0");
  return { inicio: `${p.ano}-${dois(primeiro)}-01`, fim: `${p.ano}-${dois(ultimo)}-${dois(diasNoMes)}` };
}
