"use client";

// Filtros do Painel: mês, semestre ou ano, e qual. O semestre segue o mês escolhido.

import type { PedidoResumo, TipoPeriodo } from "@/domain/resumo";
import { MESES_POR_EXTENSO } from "@/presentation/format";

const TIPOS: { valor: TipoPeriodo; rotulo: string }[] = [
  { valor: "month", rotulo: "Mês" },
  { valor: "semester", rotulo: "Semestre" },
  { valor: "year", rotulo: "Ano" },
];

type Props = { pedido: PedidoResumo; onMudar: (p: PedidoResumo) => void };

export function FiltroPeriodo({ pedido, onMudar }: Props) {
  return (
    <div className="filtro-periodo">
      <div className="segmentos" role="group" aria-label="Período">
        {TIPOS.map((t) => (
          <button key={t.valor} type="button" aria-pressed={pedido.tipo === t.valor} onClick={() => onMudar({ ...pedido, tipo: t.valor })}>
            {t.rotulo}
          </button>
        ))}
      </div>
      <div className="data">
        <label>
          Mês
          <select value={pedido.mes} onChange={(e) => onMudar({ ...pedido, mes: Number(e.target.value) })}>
            {MESES_POR_EXTENSO.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
        </label>
        <label>
          Ano
          <input type="number" value={pedido.ano} onChange={(e) => onMudar({ ...pedido, ano: Number(e.target.value) })} />
        </label>
      </div>
    </div>
  );
}
