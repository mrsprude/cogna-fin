// Caso de uso: apagar uma meta.

import type { MetaRepository } from "@/domain/repositorios";
import { executar, falha, type Resultado } from "./resultado";

export async function removerMeta(repo: MetaRepository, id: string): Promise<Resultado> {
  if (!id) return falha("Meta inválida.");
  return executar(() => repo.remover(id));
}
