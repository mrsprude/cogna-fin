"use client";

// Os 3 cards do Painel (mês, semestre e ano). Cada um tem um anel com quanto
// das receitas já foi gasto. Clicar num card abre os detalhes logo abaixo.

import { fracaoGasta, type PedidoResumo, type TipoPeriodo } from "@/domain/resumo";
import { brlCentavos, MESES } from "@/presentation/format";
import { AnelSvg } from "@/presentation/graficos/Anel";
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
              <>
                <div className="periodo-anel">
                  <AnelSvg
                    fracao={fracaoGasta(r.receitas, r.despesas)}
                    texto={r.receitas > 0 ? undefined : "—"}
                    rotulo="Receitas já gastas"
                    className="anel-mini"
                  />
                  <span className="muted">
                    {r.receitas > 0 ? "das receitas já gastas" : r.despesas > 0 ? "gastos sem receitas no período" : "sem lançamentos"}
                  </span>
                </div>
                <dl>
                  <dt>Receitas</dt><dd className="pos">{brlCentavos(r.receitas)}</dd>
                  <dt>Despesas</dt><dd>{brlCentavos(r.despesas)}</dd>
                  <dt>Saldo</dt><dd className={r.saldo >= 0 ? "pos" : "neg"}><strong>{brlCentavos(r.saldo)}</strong></dd>
                </dl>
              </>
            ) : (
              <span className="muted">Carregando…</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
