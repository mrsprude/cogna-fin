// Pedaços de validação reaproveitados pelos esquemas dos casos de uso.

import { z } from "zod";
import { paraCentavos } from "@/domain/dinheiro";

/** Texto digitado ("1.234,56") que vira centavos; recusa valor inválido. */
export const valorEmReais = (mensagem: string) =>
  z.string().transform((texto, ctx) => {
    const centavos = paraCentavos(texto);
    if (centavos === null) {
      ctx.addIssue({ code: "custom", message: mensagem });
      return z.NEVER;
    }
    return centavos;
  });

export const dataISO = (mensagem: string) =>
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/, { message: mensagem });

/** Texto opcional: vazio ou só espaços vira null. */
export const textoOpcional = z
  .string()
  .nullish()
  .transform((t) => (t && t.trim() !== "" ? t.trim() : null));

export const tipoLancamento = z.enum(["expense", "income"]);
