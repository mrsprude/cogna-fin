// Casos de uso: pausar/reativar uma mesada e remover uma mesada.

import type { MesadaRepository } from "@/domain/repositorios";
import { executar, falha, type Resultado } from "./resultado";

export async function definirMesadaAtiva(repo: MesadaRepository, id: string, ativa: boolean): Promise<Resultado> {
  if (!id) return falha("Mesada inválida.");
  return executar(() => repo.definirAtiva(id, ativa));
}

export async function removerMesada(repo: MesadaRepository, id: string): Promise<Resultado> {
  if (!id) return falha("Mesada inválida.");
  return executar(() => repo.remover(id));
}
