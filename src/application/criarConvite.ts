// Caso de uso: convidar alguém (pelo email) para o espaço. Gera um link; o envio é manual.

import { z } from "zod";
import { normalizarEmail } from "@/domain/espaco";
import type { EspacoRepository } from "@/domain/repositorios";
import { executar, type Resultado, validar } from "./resultado";

export const esquemaCriarConvite = z.object({
  email: z
    .string()
    .transform(normalizarEmail)
    .pipe(z.email({ message: "Email inválido." })),
});

export type EntradaCriarConvite = z.input<typeof esquemaCriarConvite>;

export async function criarConvite(
  repo: EspacoRepository,
  espacoId: string,
  entrada: EntradaCriarConvite
): Promise<Resultado> {
  const v = validar(esquemaCriarConvite, entrada);
  if (!v.ok) return v;
  return executar(() => repo.criarConvite(espacoId, v.valor.email));
}
