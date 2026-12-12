// Caso de uso: informar quanto já foi juntado para a meta (progresso manual).

import type { MetaRepository } from "@/domain/repositorios";
import { valorEmReais } from "./campos";
import { executar, falha, type Resultado, validar } from "./resultado";

export const esquemaValorMeta = valorEmReais("Valor inválido. Use, por exemplo, 2.500,00.");

export async function atualizarValorMeta(repo: MetaRepository, id: string, valor: string): Promise<Resultado> {
  if (!id) return falha("Meta inválida.");
  const v = validar(esquemaValorMeta, valor);
  if (!v.ok) return v;
  return executar(() => repo.atualizarValor(id, v.valor));
}
