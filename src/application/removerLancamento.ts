// Caso de uso: apagar uma receita ou despesa lançada por engano.

import type { LancamentoRepository } from "@/domain/repositorios";
import { executar, falha, type Resultado } from "./resultado";

export async function removerLancamento(repo: LancamentoRepository, id: string): Promise<Resultado> {
  if (!id) return falha("Lançamento inválido.");
  return executar(() => repo.remover(id));
}
