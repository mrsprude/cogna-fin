// Caso de uso: registrar a renegociação de uma dívida (à vista, parcelada ou
// com entrada + parcelas).
// As parcelas são geradas no banco pela função renegotiate_debt(), de forma
// atômica; a mesma regra está em gerarParcelas() (src/domain/divida.ts).

import { z } from "zod";
import type { DividaRepository } from "@/domain/repositorios";
import { entradaValida } from "@/domain/divida";
import { dataISO, dataOpcional, textoOpcional, valorEmReais, valorOpcionalEmReais } from "./campos";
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
    comEntrada: z.boolean().default(false),
    valorEntrada: valorOpcionalEmReais("Valor da entrada inválido. Use, por exemplo, 300,00."),
    dataEntrada: dataOpcional("Informe a data da entrada."),
  })
  .transform(({ comEntrada, valorEntrada, dataEntrada, ...r }, ctx) => {
    if (r.modo === "lump_sum") return { ...r, quantidadeParcelas: 1, entrada: null };
    if (!comEntrada) return { ...r, entrada: null };
    const recusar = (message: string) => {
      ctx.addIssue({ code: "custom", message });
      return z.NEVER;
    };
    if (valorEntrada === null) return recusar("Informe o valor da entrada.");
    if (!entradaValida(valorEntrada, r.total)) return recusar("A entrada precisa ser menor que o valor final acordado.");
    if (dataEntrada === null) return recusar("Informe a data da entrada.");
    return { ...r, entrada: { valor: valorEntrada, vencimento: dataEntrada } };
  });

export type EntradaRenegociarDivida = z.input<typeof esquemaRenegociarDivida>;

export async function renegociarDivida(repo: DividaRepository, entrada: EntradaRenegociarDivida): Promise<Resultado> {
  const v = validar(esquemaRenegociarDivida, entrada);
  if (!v.ok) return v;
  return executar(() => repo.renegociar(v.valor));
}
