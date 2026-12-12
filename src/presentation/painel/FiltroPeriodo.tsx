"use client";

import type { PedidoResumo, TipoPeriodo } from "@/domain/resumo";
import { MESES } from "@/presentation/format";

type Props = { pedido: PedidoResumo; onMudar: (p: PedidoResumo) => void };

export function FiltroPeriodo({ pedido, onMudar }: Props) {
  return (
    <div className="card row">
      <label>
        Visão
        <select value={pedido.tipo} onChange={(e) => onMudar({ ...pedido, tipo: e.target.value as TipoPeriodo })}>
          <option value="month">Mensal</option>
          <option value="semester">Semestral</option>
          <option value="year">Anual</option>
        </select>
      </label>
      <label>
        Ano
        <input
          type="number"
          value={pedido.ano}
          onChange={(e) => onMudar({ ...pedido, ano: Number(e.target.value) })}
          style={{ width: 90 }}
        />
      </label>
      {pedido.tipo === "month" && (
        <label>
          Mês
          <select value={pedido.mes} onChange={(e) => onMudar({ ...pedido, mes: Number(e.target.value) })}>
            {MESES.map((m, i) => (
              <option key={m} value={i + 1}>{m}</option>
            ))}
          </select>
        </label>
      )}
      {pedido.tipo === "semester" && (
        <label>
          Semestre
          <select value={pedido.semestre} onChange={(e) => onMudar({ ...pedido, semestre: Number(e.target.value) })}>
            <option value={1}>1º (jan–jun)</option>
            <option value={2}>2º (jul–dez)</option>
          </select>
        </label>
      )}
    </div>
  );
}
