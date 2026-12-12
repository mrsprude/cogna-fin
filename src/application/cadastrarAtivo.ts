// Caso de uso: cadastrar um investimento (ativo) da carteira.

import { z } from "zod";
import type { InvestimentoRepository } from "@/domain/repositorios";
import { textoOpcional } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

export const esquemaCadastrarAtivo = z.object({
  nome: z.string().trim().min(1, { message: "Informe o nome do investimento." }),
  tipo: z.enum(["fixed_income", "stocks", "fii", "crypto", "funds", "other"], { message: "Escolha o tipo." }),
  instituicao: textoOpcional,
});

export type EntradaCadastrarAtivo = z.input<typeof esquemaCadastrarAtivo>;

export async function cadastrarAtivo(
  repo: InvestimentoRepository,
  espacoId: string,
  entrada: EntradaCadastrarAtivo
): Promise<Resultado> {
  const v = validar(esquemaCadastrarAtivo, entrada);
  if (!v.ok) return v;
  return executar(() => repo.cadastrar(espacoId, v.valor));
}
