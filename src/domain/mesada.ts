// Mesadas: um valor por mês para cada pessoa gastar como quiser. Regras puras,
// em centavos. O gasto da mesada é um lançamento de despesa comum (conta no
// Painel); a mesada é só um limite. A sobra de um mês não passa para o próximo.

import type { Centavos } from "./dinheiro";
import type { Lancamento } from "./lancamento";

export type Mesada = {
  id: string;
  pessoa: string;
  valorMensal: Centavos;
  ativa: boolean;
};

export type NovaMesada = { pessoa: string; valorMensal: Centavos };

export type SituacaoMesada = {
  gasto: Centavos;
  saldo: Centavos; // negativo = estourou
  fracao: number; // gasto / valor mensal (pode passar de 1)
  estourou: boolean;
  gastos: Lancamento[]; // despesas do mês que saíram desta mesada
};

/** Situação de uma mesada no mês, a partir dos lançamentos desse mês. */
export function situacaoDaMesada(mesada: Mesada, lancamentosDoMes: Lancamento[]): SituacaoMesada {
  const gastos = lancamentosDoMes.filter((l) => l.mesadaId === mesada.id && l.tipo === "expense");
  const gasto = gastos.reduce((s, l) => s + l.valor, 0);
  const saldo = mesada.valorMensal - gasto;
  const fracao = mesada.valorMensal > 0 ? gasto / mesada.valorMensal : gasto > 0 ? 2 : 0;
  return { gasto, saldo, fracao, estourou: saldo < 0, gastos };
}

/** Ativas primeiro, depois por nome. */
export function ordenarMesadas(mesadas: Mesada[]): Mesada[] {
  return [...mesadas].sort((a, b) => Number(b.ativa) - Number(a.ativa) || a.pessoa.localeCompare(b.pessoa, "pt-BR"));
}
