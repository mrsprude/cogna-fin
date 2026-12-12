// Caso de uso: definir, alterar ou remover o teto mensal de uma categoria de despesa.
// Campo vazio = sem teto.

import { z } from "zod";
import type { Categoria } from "@/domain/categoria";
import { paraCentavos } from "@/domain/dinheiro";
import type { CategoriaRepository } from "@/domain/repositorios";
import { executar, falha, type Resultado, validar } from "./resultado";

export const esquemaDefinirTeto = z.object({
  teto: z.string().transform((texto, ctx) => {
    if (texto.trim() === "") return null;
    const centavos = paraCentavos(texto);
    if (centavos === null || centavos <= 0) {
      ctx.addIssue({ code: "custom", message: "Teto inválido. Use, por exemplo, 800,00, ou deixe vazio para remover." });
      return z.NEVER;
    }
    return centavos;
  }),
});

export type EntradaDefinirTeto = z.input<typeof esquemaDefinirTeto>;

export async function definirTetoCategoria(
  repo: CategoriaRepository,
  categoria: Categoria,
  entrada: EntradaDefinirTeto
): Promise<Resultado> {
  if (categoria.tipo !== "expense") return falha("Só categorias de despesa têm teto.");
  const v = validar(esquemaDefinirTeto, entrada);
  if (!v.ok) return v;
  return executar(() => repo.definirTeto(categoria.id, v.valor.teto));
}
