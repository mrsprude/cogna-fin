// Cartões de resumo das dívidas que ainda não foram quitadas.

import { type Divida, saldoEmAberto } from "@/domain/divida";
import type { CartaoResumo } from "@/presentation/CartoesResumo";
import { brlCentavos } from "@/presentation/format";

export function cartoesDasDividas(dividas: Divida[]): CartaoResumo[] {
  return dividas
    .filter((d) => d.status !== "paid")
    .map((d) => {
      const parcelas = d.negociacoes.flatMap((n) => n.parcelas);
      const faltam = parcelas.filter((p) => !p.pagaEm).length;
      return {
        id: d.id,
        titulo: d.credor,
        valor: brlCentavos(saldoEmAberto(d)),
        detalhe: parcelas.length === 0 ? "sem renegociação" : `${faltam} ${faltam === 1 ? "pagamento restante" : "pagamentos restantes"}`,
        cor: parcelas.length === 0 ? "amarelo" : "azul",
      };
    });
}
