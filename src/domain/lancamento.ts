// Lançamentos avulsos (receitas e despesas). Parcelas de dívida não são
// lançamentos: entram no resumo pela view monthly_cashflow.

import type { TipoLancamento } from "./categoria";
import type { Centavos } from "./dinheiro";

/** A pagar, agendada ou paga (mesmos códigos do banco). Receita é sempre "paid". */
export type SituacaoLancamento = "pending" | "scheduled" | "paid";

export type NovoLancamento = {
  tipo: TipoLancamento;
  valor: Centavos; // sempre maior que zero
  data: string; // "AAAA-MM-DD"
  categoriaId: string | null;
  mesadaId: string | null; // gasto que saiu da mesada de alguém (planejado)
  pagoPor: string | null; // id do usuário
  descricao: string | null;
  situacao: SituacaoLancamento;
};

/** Lançamento já gravado, como aparece na lista do Painel. */
export type Lancamento = {
  id: string;
  tipo: TipoLancamento;
  valor: Centavos;
  data: string;
  categoriaId: string | null;
  mesadaId: string | null;
  descricao: string | null;
  pagoPor: string | null;
  situacao: SituacaoLancamento;
};

/** Campos que podem ser editados (quem pagou fica como está). */
export type EdicaoLancamento = Pick<NovoLancamento, "tipo" | "valor" | "data" | "categoriaId" | "mesadaId" | "descricao" | "situacao">;

/** Filtro da lista do Painel. categoria: "todas", "sem" (sem categoria) ou o id. */
export type FiltroLancamentos = {
  categoria: string;
  tipo: TipoLancamento | "todos";
  situacao: SituacaoLancamento | "todas"; // escolher uma situação mostra só despesas
};

export const SEM_FILTRO: FiltroLancamentos = { categoria: "todas", tipo: "todos", situacao: "todas" };

export function temFiltro(f: FiltroLancamentos): boolean {
  return f.categoria !== "todas" || f.tipo !== "todos" || f.situacao !== "todas";
}

export function filtrarLancamentos(lista: Lancamento[], f: FiltroLancamentos): Lancamento[] {
  return lista.filter(
    (l) =>
      (f.tipo === "todos" || l.tipo === f.tipo) &&
      (f.situacao === "todas" || (l.tipo === "expense" && l.situacao === f.situacao)) &&
      (f.categoria === "todas" || (f.categoria === "sem" ? l.categoriaId === null : l.categoriaId === f.categoria))
  );
}

/** Junta os lançamentos da mesma data, na ordem em que as datas aparecem na lista. */
export function agruparPorData(lista: Lancamento[]): { data: string; itens: Lancamento[] }[] {
  const grupos = new Map<string, Lancamento[]>();
  for (const l of lista) grupos.set(l.data, [...(grupos.get(l.data) ?? []), l]);
  return [...grupos].map(([data, itens]) => ({ data, itens }));
}

/** Totais de uma lista (receitas e despesas separadas, em centavos). */
export function totaisDosLancamentos(lista: Lancamento[]): { quantidade: number; receitas: Centavos; despesas: Centavos } {
  return {
    quantidade: lista.length,
    receitas: lista.filter((l) => l.tipo === "income").reduce((s, l) => s + l.valor, 0),
    despesas: lista.filter((l) => l.tipo === "expense").reduce((s, l) => s + l.valor, 0),
  };
}
