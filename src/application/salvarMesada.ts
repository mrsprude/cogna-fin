// Casos de uso: criar uma mesada ou corrigir nome e valor de uma existente.

import { z } from "zod";
import type { MesadaRepository } from "@/domain/repositorios";
import { valorEmReais } from "./campos";
import { executar, falha, type Resultado, validar } from "./resultado";

export const esquemaMesada = z.object({
  pessoa: z.string().trim().min(1, { message: "Informe de quem é a mesada." }).max(60, { message: "Nome muito longo." }),
  valorMensal: valorEmReais("Valor inválido. Use, por exemplo, 500,00."),
});

export type EntradaMesada = z.input<typeof esquemaMesada>;

export async function criarMesada(repo: MesadaRepository, espacoId: string, entrada: EntradaMesada): Promise<Resultado> {
  const v = validar(esquemaMesada, entrada);
  if (!v.ok) return v;
  return executar(() => repo.criar(espacoId, v.valor));
}

export async function editarMesada(repo: MesadaRepository, id: string, entrada: EntradaMesada): Promise<Resultado> {
  if (!id) return falha("Mesada inválida.");
  const v = validar(esquemaMesada, entrada);
  if (!v.ok) return v;
  return executar(() => repo.editar(id, v.valor));
}
