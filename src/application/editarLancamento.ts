// Caso de uso: corrigir uma receita ou despesa já lançada.
// Mesmas regras do criar; quem pagou e a mesada não mudam.

import { z } from "zod";
import type { LancamentoRepository } from "@/domain/repositorios";
import { esquemaCriarLancamento } from "./criarLancamento";
import { executar, falha, type Resultado, validar } from "./resultado";

export const esquemaEditarLancamento = esquemaCriarLancamento.pick({
  tipo: true,
  valor: true,
  data: true,
  categoriaId: true,
  descricao: true,
});

export type EntradaEditarLancamento = z.input<typeof esquemaEditarLancamento>;

export async function editarLancamento(
  repo: LancamentoRepository,
  id: string,
  entrada: EntradaEditarLancamento
): Promise<Resultado> {
  if (!id) return falha("Lançamento inválido.");
  const v = validar(esquemaEditarLancamento, entrada);
  if (!v.ok) return v;
  return executar(() => repo.atualizar(id, v.valor));
}
