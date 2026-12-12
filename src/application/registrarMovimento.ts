// Caso de uso: registrar um aporte, um resgate ou o saldo atual de um investimento.
// Aporte e resgate precisam ser maiores que zero; saldo pode ser zero (ativo zerado).

import { z } from "zod";
import type { InvestimentoRepository } from "@/domain/repositorios";
import { dataISO, valorEmReais } from "./campos";
import { executar, type Resultado, validar } from "./resultado";

export const esquemaRegistrarMovimento = z
  .object({
    ativoId: z.string().min(1),
    tipo: z.enum(["deposit", "withdrawal", "balance"], { message: "Escolha o tipo do movimento." }),
    data: dataISO("Informe a data."),
    valor: valorEmReais("Valor inválido. Use, por exemplo, 1.000,00."),
  })
  .refine((m) => m.tipo === "balance" || m.valor > 0, {
    message: "Aporte e resgate precisam ser maiores que zero.",
  });

export type EntradaRegistrarMovimento = z.input<typeof esquemaRegistrarMovimento>;

export async function registrarMovimento(
  repo: InvestimentoRepository,
  espacoId: string,
  entrada: EntradaRegistrarMovimento
): Promise<Resultado> {
  const v = validar(esquemaRegistrarMovimento, entrada);
  if (!v.ok) return v;
  return executar(() => repo.registrarMovimento(espacoId, v.valor));
}
