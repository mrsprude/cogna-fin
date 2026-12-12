// Caso de uso: criar uma categoria de receita ou despesa.

import { z } from "zod";
import type { CategoriaRepository } from "@/domain/repositorios";
import { tipoLancamento } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

export const esquemaCriarCategoria = z.object({
  nome: z.string().trim().min(1, { message: "Informe o nome da categoria." }),
  tipo: tipoLancamento,
});

export type EntradaCriarCategoria = z.input<typeof esquemaCriarCategoria>;

export async function criarCategoria(
  repo: CategoriaRepository,
  espacoId: string,
  entrada: EntradaCriarCategoria
): Promise<Resultado> {
  const v = validar(esquemaCriarCategoria, entrada);
  if (!v.ok) return v;
  return executar(() => repo.criar(espacoId, v.valor));
}
