// Caso de uso: apagar uma dívida, com as renegociações e parcelas dela.

import type { DividaRepository } from "@/domain/repositorios";
import { executar, falha, type Resultado } from "./resultado";

export async function removerDivida(repo: DividaRepository, dividaId: string): Promise<Resultado> {
  if (!dividaId) return falha("Dívida inválida.");
  return executar(() => repo.remover(dividaId));
}
