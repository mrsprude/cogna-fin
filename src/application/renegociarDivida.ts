// Caso de uso: registrar a renegociação de uma dívida (à vista ou parcelada).
// As parcelas são geradas no banco pela função renegotiate_debt(), de forma
// atômica; a mesma regra está em gerarParcelas() (src/domain/divida.ts).

import { z } from "zod";
import type { DividaRepository } from "@/domain/repositorios";
import { dataISO, textoOpcional, valorEmReais } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

export const esquemaRenegociarDivida = z
  .object({
    dividaId: z.string().min(1),
    modo: z.enum(["lump_sum", "installments"]),
    total: valorEmReais("Valor final inválido. Use, por exemplo, 1.200,00."),
    quantidadeParcelas: z.coerce
      .number({ message: "Número de parcelas inválido." })
      .int({ message: "Número de parcelas inválido." })
      .min(1, { message: "Informe pelo menos 1 parcela." })
      .max(120, { message: "No máximo 120 parcelas." }),
    primeiroVencimento: dataISO("Informe a data do 1º vencimento."),
    observacoes: textoOpcional,
  })
  .transform((r) => ({ ...r, quantidadeParcelas: r.modo === "lump_sum" ? 1 : r.quantidadeParcelas }));

export type EntradaRenegociarDivida = z.input<typeof esquemaRenegociarDivida>;

export async function renegociarDivida(repo: DividaRepository, entrada: EntradaRenegociarDivida): Promise<Resultado> {
  const v = validar(esquemaRenegociarDivida, entrada);
  if (!v.ok) return v;
  return executar(() => repo.renegociar(v.valor));
}
