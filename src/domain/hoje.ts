// O dia de hoje no Painel: contas e parcelas para pagar e gastos já feitos.
// Regras puras; "hoje" vem de fora para poder testar.

import type { Centavos } from "./dinheiro";
import type { Divida, Parcela } from "./divida";
import type { Lancamento } from "./lancamento";

type Comum = { chave: string; valor: Centavos; vencimento: string };

/** Algo a pagar hoje: uma despesa lançada ou uma parcela de dívida. */
export type TarefaDoDia =
  | (Comum & { origem: "conta"; lancamento: Lancamento })
  | (Comum & { origem: "parcela"; divida: Divida; parcela: Parcela; quantidadeParcelas: number });

const porVencimento = (a: TarefaDoDia, b: TarefaDoDia) => a.vencimento.localeCompare(b.vencimento);

/** O que vence hoje ou já venceu e continua em aberto, do mais antigo para o mais novo. */
export function tarefasDoDia(contas: Lancamento[], dividas: Divida[], hoje: string): TarefaDoDia[] {
  const deContas = contas
    .filter((l) => l.tipo === "expense" && l.situacao !== "paid" && l.data <= hoje)
    .map((l): TarefaDoDia => ({ origem: "conta", chave: `conta-${l.id}`, valor: l.valor, vencimento: l.data, lancamento: l }));
  const deParcelas = dividas.flatMap((d) =>
    d.negociacoes.flatMap((n) =>
      n.parcelas
        .filter((p) => !p.pagaEm && p.vencimento <= hoje)
        .map((p): TarefaDoDia => ({
          origem: "parcela", chave: `parcela-${p.id}`, valor: p.valor, vencimento: p.vencimento,
          divida: d, parcela: p, quantidadeParcelas: n.quantidadeParcelas,
        }))
    )
  );
  return [...deContas, ...deParcelas].sort(porVencimento);
}

/** Junta as pendentes com as que acabaram de ser marcadas, sem repetir e sem mudar a ordem na tela. */
export function comFeitas(pendentes: TarefaDoDia[], feitas: TarefaDoDia[]): { tarefa: TarefaDoDia; feita: boolean }[] {
  const abertas = new Set(pendentes.map((t) => t.chave));
  return [
    ...pendentes.map((tarefa) => ({ tarefa, feita: false })),
    ...feitas.filter((t) => !abertas.has(t.chave)).map((tarefa) => ({ tarefa, feita: true })),
  ].sort((a, b) => porVencimento(a.tarefa, b.tarefa) || a.tarefa.chave.localeCompare(b.tarefa.chave));
}

/** Despesas pagas com a data de hoje e a soma delas. */
export function gastosDoDia(lancamentos: Lancamento[], hoje: string): { itens: Lancamento[]; total: Centavos } {
  const itens = lancamentos.filter((l) => l.tipo === "expense" && l.situacao === "paid" && l.data === hoje);
  return { itens, total: itens.reduce((s, l) => s + l.valor, 0) };
}
