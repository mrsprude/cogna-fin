// Caso de uso: excluir um movimento de investimento lançado errado.

import type { InvestimentoRepository } from "@/domain/repositorios";
import { executar, type Resultado } from "./resultado";

export async function excluirMovimento(repo: InvestimentoRepository, movimentoId: string): Promise<Resultado> {
  return executar(() => repo.excluirMovimento(movimentoId));
}
