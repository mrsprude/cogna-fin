// Caso de uso: concluir, desistir ou reativar uma meta.

import { z } from "zod";
import type { StatusMeta } from "@/domain/meta";
import type { MetaRepository } from "@/domain/repositorios";
import { executar, falha, type Resultado, validar } from "./resultado";

export const esquemaStatusMeta = z.enum(["active", "done", "dropped"], { message: "Situação inválida." });

export async function mudarStatusMeta(repo: MetaRepository, id: string, status: StatusMeta): Promise<Resultado> {
  if (!id) return falha("Meta inválida.");
  const v = validar(esquemaStatusMeta, status);
  if (!v.ok) return v;
  return executar(() => repo.mudarStatus(id, v.valor));
}
