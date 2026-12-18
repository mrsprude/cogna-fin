// Textos da situação de uma despesa, usados no formulário, na lista e no filtro.

import type { SituacaoLancamento } from "@/domain/lancamento";

export const SITUACOES: { valor: SituacaoLancamento; rotulo: string }[] = [
  { valor: "pending", rotulo: "A pagar" },
  { valor: "scheduled", rotulo: "Agendada" },
  { valor: "paid", rotulo: "Paga" },
];
