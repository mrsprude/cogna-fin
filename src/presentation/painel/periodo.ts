// Nomes do período aberto no Painel.

import type { PedidoResumo } from "@/domain/resumo";
import { MESES_POR_EXTENSO } from "@/presentation/format";

/** "dezembro de 2026", "2º semestre de 2026" ou "2026". O semestre segue o mês escolhido. */
export function tituloDoPeriodo(p: PedidoResumo): string {
  if (p.tipo === "month") return `${MESES_POR_EXTENSO[p.mes - 1]} de ${p.ano}`;
  if (p.tipo === "semester") return `${p.mes <= 6 ? 1 : 2}º semestre de ${p.ano}`;
  return String(p.ano);
}
