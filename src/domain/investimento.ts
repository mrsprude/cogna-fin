// Investimentos, versão manual: a pessoa registra aportes, resgates e o saldo
// que vê no app do banco. Regras puras, valores em centavos, datas "AAAA-MM-DD".
// Aportes e resgates NÃO entram no resumo de receitas e despesas: investir é
// mover o próprio dinheiro de lugar, não é gasto.

import type { Centavos } from "./dinheiro";

export type TipoAtivo = "fixed_income" | "stocks" | "fii" | "crypto" | "funds" | "other";
export type TipoMovimento = "deposit" | "withdrawal" | "balance";

export const NOMES_TIPO_ATIVO: Record<TipoAtivo, string> = {
  fixed_income: "Renda fixa",
  stocks: "Ações",
  fii: "FII",
  crypto: "Cripto",
  funds: "Fundos",
  other: "Outro",
};

export const NOMES_TIPO_MOVIMENTO: Record<TipoMovimento, string> = {
  deposit: "Aporte",
  withdrawal: "Resgate",
  balance: "Saldo",
};

export type Movimento = { id: string; data: string; tipo: TipoMovimento; valor: Centavos };

export type Ativo = {
  id: string;
  nome: string;
  tipo: TipoAtivo;
  instituicao: string | null;
  movimentos: Movimento[];
};

export type NovoAtivo = { nome: string; tipo: TipoAtivo; instituicao: string | null };
export type NovoMovimento = { ativoId: string; data: string; tipo: TipoMovimento; valor: Centavos };

export type Posicao = {
  investido: Centavos; // aportes − resgates (todos)
  ultimoSaldo: { valor: Centavos; data: string } | null;
  valorAtual: Centavos; // estimativa de quanto o ativo vale hoje
  rendimento: Centavos | null; // só existe se houver saldo informado
};

/** Movimentos do mais antigo para o mais novo (mesma data: na ordem em que vieram). */
export function emOrdem(movimentos: Movimento[]): Movimento[] {
  return movimentos.map((m, i) => ({ m, i })).sort((a, b) => a.m.data.localeCompare(b.m.data) || a.i - b.i).map((x) => x.m);
}

function liquido(movs: Movimento[]): Centavos {
  return movs.reduce((s, m) => s + (m.tipo === "deposit" ? m.valor : m.tipo === "withdrawal" ? -m.valor : 0), 0);
}

/**
 * Posição do ativo.
 * - Sem saldo informado: valor atual = total investido; rendimento desconhecido.
 * - Com saldo: rendimento = último saldo − investido até a data dele (o saldo
 *   já inclui os aportes/resgates do mesmo dia). Aportes/resgates DEPOIS do
 *   saldo somam/subtraem no valor atual, sem mudar o rendimento.
 */
export function posicao(ativo: Ativo): Posicao {
  const movs = emOrdem(ativo.movimentos);
  const investido = liquido(movs);
  const saldos = movs.filter((m) => m.tipo === "balance");
  const ultimo = saldos[saldos.length - 1];
  if (!ultimo) return { investido, ultimoSaldo: null, valorAtual: investido, rendimento: null };

  const ate = movs.filter((m) => m.data <= ultimo.data);
  const depois = movs.filter((m) => m.data > ultimo.data);
  return {
    investido,
    ultimoSaldo: { valor: ultimo.valor, data: ultimo.data },
    valorAtual: ultimo.valor + liquido(depois),
    rendimento: ultimo.valor - liquido(ate),
  };
}

/** Soma da carteira: valor atual estimado e total investido. */
export function totalCarteira(ativos: Ativo[]): { valorAtual: Centavos; investido: Centavos } {
  return ativos.reduce(
    (t, a) => {
      const p = posicao(a);
      return { valorAtual: t.valorAtual + p.valorAtual, investido: t.investido + p.investido };
    },
    { valorAtual: 0, investido: 0 }
  );
}
