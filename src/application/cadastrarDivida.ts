// Caso de uso: cadastrar uma dívida (ainda sem renegociação).

import { z } from "zod";
import type { DividaRepository } from "@/domain/repositorios";
import { textoOpcional, valorEmReais } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

export const esquemaCadastrarDivida = z.object({
  credor: z.string().trim().min(1, { message: "Informe o credor." }),
  descricao: textoOpcional,
  valorOriginal: valorEmReais("Valor original inválido. Use, por exemplo, 1.500,00."),
});

export type EntradaCadastrarDivida = z.input<typeof esquemaCadastrarDivida>;

export async function cadastrarDivida(
  repo: DividaRepository,
  espacoId: string,
  entrada: EntradaCadastrarDivida
): Promise<Resultado> {
  const v = validar(esquemaCadastrarDivida, entrada);
  if (!v.ok) return v;
  return executar(() => repo.cadastrar(espacoId, v.valor));
}
