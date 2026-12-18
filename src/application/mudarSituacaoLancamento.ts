// Caso de uso: marcar uma despesa como a pagar, agendada ou paga.

import type { Lancamento, SituacaoLancamento } from "@/domain/lancamento";
import type { LancamentoRepository } from "@/domain/repositorios";
import { executar, falha, type Resultado } from "./resultado";

export async function mudarSituacaoLancamento(
  repo: LancamentoRepository,
  lancamento: Pick<Lancamento, "id" | "tipo">,
  situacao: SituacaoLancamento
): Promise<Resultado> {
  if (lancamento.tipo === "income") return falha("Só despesas têm situação de pagamento.");
  return executar(() => repo.mudarSituacao(lancamento.id, situacao));
}
