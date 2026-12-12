// Caso de uso: desfazer uma renegociação registrada por engano. Apaga as
// parcelas geradas e a dívida volta a "em aberto", para renegociar de novo.

import { type Divida, podeDesfazerRenegociacao } from "@/domain/divida";
import type { DividaRepository } from "@/domain/repositorios";
import { executar, falha, type Resultado } from "./resultado";

export async function desfazerRenegociacao(repo: DividaRepository, divida: Divida): Promise<Resultado> {
  if (!podeDesfazerRenegociacao(divida)) return falha("Esta dívida não tem renegociação para desfazer.");
  return executar(() => repo.desfazerRenegociacao(divida.id));
}
