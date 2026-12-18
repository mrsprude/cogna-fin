// Etiqueta da situação de uma despesa: paga, agendada, a pagar, vencida...

import { prazoDaConta } from "@/domain/contasAPagar";
import type { Lancamento } from "@/domain/lancamento";
import { hojeISO } from "@/presentation/format";

export function EtiquetaSituacao({ lancamento }: { lancamento: Lancamento }) {
  if (lancamento.tipo === "income") return null;
  if (lancamento.situacao === "paid") return <span className="badge status-done">paga</span>;
  const prazo = prazoDaConta(lancamento, hojeISO());
  if (prazo === "vencida") return <span className="badge vencida">vencida</span>;
  if (prazo === "conferir") return <span className="badge vencida">agendada: confira se foi paga</span>;
  return <span className="badge">{lancamento.situacao === "scheduled" ? "agendada" : "a pagar"}</span>;
}
