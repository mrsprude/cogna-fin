// Lançamentos avulsos (receitas e despesas). Parcelas de dívida não são
// lançamentos: entram no resumo pela view monthly_cashflow.

import type { TipoLancamento } from "./categoria";
import type { Centavos } from "./dinheiro";

export type NovoLancamento = {
  tipo: TipoLancamento;
  valor: Centavos; // sempre maior que zero
  data: string; // "AAAA-MM-DD"
  categoriaId: string | null;
  mesadaId: string | null; // gasto que saiu da mesada de alguém (planejado)
  pagoPor: string | null; // id do usuário
  descricao: string | null;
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
};

/** Campos que podem ser editados (quem pagou fica como está). */
export type EdicaoLancamento = Pick<NovoLancamento, "tipo" | "valor" | "data" | "categoriaId" | "mesadaId" | "descricao">;
