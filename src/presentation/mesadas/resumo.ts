// Cartões de resumo das mesadas ativas: quanto sobra no mês.

import type { Lancamento } from "@/domain/lancamento";
import { type Mesada, situacaoDaMesada } from "@/domain/mesada";
import type { CartaoResumo } from "@/presentation/CartoesResumo";
import { brlCentavos } from "@/presentation/format";

export function cartoesDasMesadas(mesadas: Mesada[], lancamentosDoMes: Lancamento[]): CartaoResumo[] {
  return mesadas
    .filter((m) => m.ativa)
    .map((m) => {
      const s = situacaoDaMesada(m, lancamentosDoMes);
      return {
        id: m.id,
        titulo: m.pessoa,
        valor: brlCentavos(Math.abs(s.saldo)),
        detalhe: s.estourou ? "acima da mesada" : "ainda disponível",
        cor: s.estourou ? "vermelho" : "verde",
      };
    });
}
