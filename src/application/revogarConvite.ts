// Caso de uso: cancelar um convite que ainda não foi aceito.

import type { EspacoRepository } from "@/domain/repositorios";
import { executar, type Resultado } from "./resultado";

export async function revogarConvite(repo: EspacoRepository, conviteId: string): Promise<Resultado> {
  return executar(() => repo.revogarConvite(conviteId));
}
