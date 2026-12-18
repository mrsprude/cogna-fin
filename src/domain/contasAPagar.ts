// Contas a pagar: despesas lançadas que ainda não foram marcadas como pagas.
// Regras puras; "hoje" vem de fora para poder testar.

import type { Centavos } from "./dinheiro";
import type { Lancamento, SituacaoLancamento } from "./lancamento";

/** "Próximas" = vencem de hoje até esta quantidade de dias à frente. */
export const DIAS_DE_AVISO = 7;

/** vencida: passou da data sem pagar. conferir: estava agendada e a data passou. */
export type PrazoDaConta = "vencida" | "conferir" | "proxima" | "depois";

/** Situação sugerida ao lançar: data futura = a pagar; hoje ou antes = paga. */
export function situacaoSugerida(data: string, hoje: string): SituacaoLancamento {
  return data > hoje ? "pending" : "paid";
}

export function somarDias(iso: string, dias: number): string {
  const [a, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(a, m - 1, d + dias)).toISOString().slice(0, 10);
}

/** Prazo de uma despesa em aberto; null para receita ou despesa já paga. */
export function prazoDaConta(l: Pick<Lancamento, "tipo" | "situacao" | "data">, hoje: string): PrazoDaConta | null {
  if (l.tipo === "income" || l.situacao === "paid") return null;
  if (l.data < hoje) return l.situacao === "scheduled" ? "conferir" : "vencida";
  return l.data <= somarDias(hoje, DIAS_DE_AVISO) ? "proxima" : "depois";
}

export type ContasAPagar = Record<PrazoDaConta, Lancamento[]> & { quantidade: number; total: Centavos };

/** Separa as contas em aberto por prazo, cada grupo da data mais antiga para a mais nova. */
export function contasAPagar(lista: Lancamento[], hoje: string): ContasAPagar {
  const contas: ContasAPagar = { vencida: [], conferir: [], proxima: [], depois: [], quantidade: 0, total: 0 };
  for (const l of [...lista].sort((a, b) => a.data.localeCompare(b.data))) {
    const prazo = prazoDaConta(l, hoje);
    if (!prazo) continue;
    contas[prazo].push(l);
    contas.quantidade += 1;
    contas.total += l.valor;
  }
  return contas;
}
