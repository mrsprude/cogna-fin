"use client";

// Filtros do Painel: ano e mês. O semestre segue o mês escolhido.

import type { PedidoResumo } from "@/domain/resumo";
import { MESES } from "@/presentation/format";

type Props = { pedido: PedidoResumo; onMudar: (p: PedidoResumo) => void };

export function FiltroPeriodo({ pedido, onMudar }: Props) {
  return (
    <div className="row filtros">
      <label>
        Ano
        <input
          type="number"
          value={pedido.ano}
          onChange={(e) => onMudar({ ...pedido, ano: Number(e.target.value) })}
          style={{ width: 90 }}
        />
      </label>
      <label>
        Mês
        <select value={pedido.mes} onChange={(e) => onMudar({ ...pedido, mes: Number(e.target.value) })}>
          {MESES.map((m, i) => (
            <option key={m} value={i + 1}>{m}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
