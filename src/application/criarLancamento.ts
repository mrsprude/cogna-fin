// Caso de uso: lançar uma receita ou despesa avulsa.

import { z } from "zod";
import type { LancamentoRepository } from "@/domain/repositorios";
import { dataISO, textoOpcional, tipoLancamento, valorEmReais } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

/** Receita não sai de mesada: se o tipo for receita, a mesada é ignorada. */
export const semMesadaEmReceita = <T extends { tipo: "expense" | "income"; mesadaId: string | null }>(l: T): T =>
  l.tipo === "income" ? { ...l, mesadaId: null } : l;

export const camposLancamento = z.object({
  tipo: tipoLancamento,
  valor: valorEmReais("Valor inválido. Use, por exemplo, 12,34.").refine((c) => c > 0, {
    message: "O valor precisa ser maior que zero.",
  }),
  data: dataISO("Informe a data."),
  categoriaId: textoOpcional,
  mesadaId: textoOpcional,
  pagoPor: textoOpcional,
  descricao: textoOpcional,
});

export const esquemaCriarLancamento = camposLancamento.transform(semMesadaEmReceita);

export type EntradaCriarLancamento = z.input<typeof esquemaCriarLancamento>;

export async function criarLancamento(
  repo: LancamentoRepository,
  espacoId: string,
  entrada: EntradaCriarLancamento
): Promise<Resultado> {
  const v = validar(esquemaCriarLancamento, entrada);
  if (!v.ok) return v;
  return executar(() => repo.criar(espacoId, v.valor));
}
