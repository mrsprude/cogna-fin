// Caso de uso: entrar no espaço de alguém pelo convite.
// O banco só aceita se o token estiver pendente e o email do login for o do convite.

import { z } from "zod";
import type { EspacoRepository } from "@/domain/repositorios";
import { textoOpcional } from "./campos";
import { falha, type Resultado, validar } from "./resultado";

export const MENSAGEM_CONVITE_INVALIDO = "Convite inválido. Confira se você entrou com o mesmo email do convite.";

export const esquemaAceitarConvite = z.object({
  token: z.string().trim().min(1, { message: MENSAGEM_CONVITE_INVALIDO }),
  nomeExibido: textoOpcional,
});

export type EntradaAceitarConvite = z.input<typeof esquemaAceitarConvite>;

/** Devolve o id do espaço. Qualquer erro do banco vira a mesma mensagem amigável. */
export async function aceitarConvite(
  repo: EspacoRepository,
  entrada: EntradaAceitarConvite
): Promise<Resultado<string>> {
  const v = validar(esquemaAceitarConvite, entrada);
  if (!v.ok) return v;
  try {
    return { ok: true, valor: await repo.aceitarConvite(v.valor.token, v.valor.nomeExibido) };
  } catch {
    return falha(MENSAGEM_CONVITE_INVALIDO);
  }
}
