// Caso de uso: criar o espaço do casal; quem cria vira dona(o).

import { z } from "zod";
import type { EspacoRepository } from "@/domain/repositorios";
import { textoOpcional } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

export const esquemaCriarEspaco = z.object({
  nome: z.string().trim().min(1, { message: "Informe o nome do espaço." }),
  nomeExibido: textoOpcional,
});

export type EntradaCriarEspaco = z.input<typeof esquemaCriarEspaco>;

/** Devolve o id do espaço criado. */
export async function criarEspaco(repo: EspacoRepository, entrada: EntradaCriarEspaco): Promise<Resultado<string>> {
  const v = validar(esquemaCriarEspaco, entrada);
  if (!v.ok) return v;
  return executar(() => repo.criar(v.valor.nome, v.valor.nomeExibido));
}
