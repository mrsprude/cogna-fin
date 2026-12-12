// Caso de uso: marcar uma parcela como paga. Se era a última aberta, a dívida vira "quitada".

import { type Divida, quitaAoPagar } from "@/domain/divida";
import type { DividaRepository } from "@/domain/repositorios";
import { executar, type Resultado } from "./resultado";

export async function pagarParcela(
  repo: DividaRepository,
  divida: Divida,
  parcelaId: string,
  hoje: string
): Promise<Resultado> {
  return executar(async () => {
    await repo.marcarParcelaPaga(parcelaId, hoje);
    if (quitaAoPagar(divida, parcelaId)) await repo.marcarQuitada(divida.id);
  });
}
