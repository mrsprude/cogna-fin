// Caso de uso: desmarcar uma parcela marcada como paga por engano.
// Se a dívida estava quitada, volta a "renegociada".

import { type Divida, statusAoDesmarcar } from "@/domain/divida";
import type { DividaRepository } from "@/domain/repositorios";
import { executar, falha, type Resultado } from "./resultado";

export async function desmarcarParcela(repo: DividaRepository, divida: Divida, parcelaId: string): Promise<Resultado> {
  const parcela = divida.negociacoes.flatMap((n) => n.parcelas).find((p) => p.id === parcelaId);
  if (!parcela) return falha("Parcela não encontrada.");
  if (!parcela.pagaEm) return falha("Esta parcela ainda não está paga.");
  return executar(async () => {
    await repo.desmarcarParcelaPaga(parcelaId);
    const novo = statusAoDesmarcar(divida);
    if (novo !== divida.status) await repo.definirStatus(divida.id, novo);
  });
}
