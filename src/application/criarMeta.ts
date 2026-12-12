// Caso de uso: criar uma meta do ano.

import { z } from "zod";
import { TIPOS_META, type TipoMeta } from "@/domain/meta";
import type { MetaRepository } from "@/domain/repositorios";
import { dataOpcional, textoOpcional, valorOpcionalEmReais } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

/** Campos que a pessoa preenche ao criar ou editar uma meta. */
export const camposMeta = {
  titulo: z.string().trim().min(1, { message: "Dê um nome para a meta." }).max(120, { message: "Nome muito longo." }),
  tipo: z.enum(TIPOS_META as [TipoMeta, ...TipoMeta[]], { message: "Escolha o tipo da meta." }),
  valorAlvo: valorOpcionalEmReais("Valor alvo inválido. Use, por exemplo, 10.000,00, ou deixe vazio."),
  prazo: dataOpcional("Prazo inválido."),
  observacoes: textoOpcional,
};

export const esquemaCriarMeta = z.object({
  ano: z.number().int().min(2000, { message: "Ano inválido." }).max(2100, { message: "Ano inválido." }),
  ...camposMeta,
});

export type EntradaCriarMeta = z.input<typeof esquemaCriarMeta>;

export async function criarMeta(repo: MetaRepository, espacoId: string, entrada: EntradaCriarMeta): Promise<Resultado> {
  const v = validar(esquemaCriarMeta, entrada);
  if (!v.ok) return v;
  return executar(() => repo.criar(espacoId, v.valor));
}
