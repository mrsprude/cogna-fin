// Caso de uso: corrigir título, tipo, valor alvo, prazo ou observações de uma meta.

import { z } from "zod";
import type { MetaRepository } from "@/domain/repositorios";
import { camposMeta } from "./criarMeta";
import { executar, falha, type Resultado, validar } from "./resultado";

export const esquemaEditarMeta = z.object(camposMeta);
export type EntradaEditarMeta = z.input<typeof esquemaEditarMeta>;

export async function editarMeta(repo: MetaRepository, id: string, entrada: EntradaEditarMeta): Promise<Resultado> {
  if (!id) return falha("Meta inválida.");
  const v = validar(esquemaEditarMeta, entrada);
  if (!v.ok) return v;
  return executar(() => repo.editar(id, v.valor));
}
