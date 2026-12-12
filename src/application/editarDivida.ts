// Caso de uso: corrigir credor, descrição ou valor original de uma dívida.
// As parcelas já geradas não mudam (para isso: desfazer a renegociação).

import { z } from "zod";
import type { DividaRepository } from "@/domain/repositorios";
import { esquemaCadastrarDivida } from "./cadastrarDivida";
import { executar, falha, type Resultado, validar } from "./resultado";

export type EntradaEditarDivida = z.input<typeof esquemaCadastrarDivida>;

export async function editarDivida(repo: DividaRepository, dividaId: string, entrada: EntradaEditarDivida): Promise<Resultado> {
  if (!dividaId) return falha("Dívida inválida.");
  const v = validar(esquemaCadastrarDivida, entrada);
  if (!v.ok) return v;
  return executar(() => repo.editar(dividaId, v.valor));
}
