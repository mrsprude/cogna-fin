// Cartões de resumo das metas em andamento que têm valor alvo.

import { faltaParaAlvo, type Meta, progressoDaMeta } from "@/domain/meta";
import type { CartaoResumo } from "@/presentation/CartoesResumo";
import { brlCentavos } from "@/presentation/format";
import { porcento } from "@/presentation/graficos/fatias";

export function cartoesDasMetas(metas: Meta[]): CartaoResumo[] {
  return metas.flatMap((m) => {
    const progresso = progressoDaMeta(m);
    if (m.status !== "active" || progresso === null) return [];
    const limite = m.tipo === "spending_limit";
    const falta = faltaParaAlvo(m) ?? 0;
    const cor: CartaoResumo["cor"] = progresso >= 1 ? (limite ? "vermelho" : "verde") : "roxo";
    const detalhe = falta > 0 ? `${limite ? "restam" : "faltam"} ${brlCentavos(falta)}` : !limite ? "alvo atingido" : progresso > 1 ? "acima do limite" : "limite atingido";
    return [{ id: m.id, titulo: m.titulo, valor: porcento(progresso), detalhe, cor }];
  });
}
