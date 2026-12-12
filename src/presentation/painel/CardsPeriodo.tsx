"use client";

// Os 3 cards do Painel (mês, semestre e ano). Clicar num card abre os
// detalhes daquele período logo abaixo.

import type { PedidoResumo, TipoPeriodo } from "@/domain/resumo";
import { brlCentavos, MESES } from "@/presentation/format";
import { type Resumos, TIPOS } from "./usePainel";

export function tituloDoPeriodo(tipo: TipoPeriodo, p: PedidoResumo): string {
  if (tipo === "month") return `${MESES[p.mes - 1]} de ${p.ano}`;
  if (tipo === "semester") return `${p.mes <= 6 ? 1 : 2}º semestre de ${p.ano}`;
  return `Ano de ${p.ano}`;
}

const NOME: Record<TipoPeriodo, string> = { month: "Mês", semester: "Semestre", year: "Ano" };

type Props = { pedido: PedidoResumo; resumos: Resumos; onEscolher: (tipo: TipoPeriodo) => void };

export function CardsPeriodo({ pedido, resumos, onEscolher }: Props) {
  return (
    <div className="periodos" role="tablist" aria-label="Período">
      {TIPOS.map((tipo) => {
        const r = resumos[tipo];
        const ativo = pedido.tipo === tipo;
        return (
          <button
            key={tipo}
            type="button"
            role="tab"
            aria-selected={ativo}
            className={`periodo ${ativo ? "ativo" : ""}`}
            onClick={() => onEscolher(tipo)}
          >
            <span className="periodo-nome">{NOME[tipo]}</span>
            <span className="periodo-titulo">{tituloDoPeriodo(tipo, pedido)}</span>
            {r ? (
              <dl>
                <dt>Receitas</dt><dd className="pos">{brlCentavos(r.receitas)}</dd>
                <dt>Despesas</dt><dd>{brlCentavos(r.despesas)}</dd>
                <dt>Saldo</dt><dd className={r.saldo >= 0 ? "pos" : "neg"}><strong>{brlCentavos(r.saldo)}</strong></dd>
              </dl>
            ) : (
              <span className="muted">Carregando…</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
