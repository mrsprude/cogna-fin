"use client";

// Cards de totais, tabela mês a mês e gastos por categoria (com barra do teto).

import { passouDoTeto, percentualDoTeto, type Resumo } from "@/domain/resumo";
import { brlCentavos } from "@/presentation/format";

export function ResumoPeriodo({ resumo }: { resumo: Resumo }) {
  return (
    <>
      <div className="grid" style={{ marginBottom: 16 }}>
        <div className="card stat"><small>Receitas</small><strong className="pos">{brlCentavos(resumo.receitas)}</strong></div>
        <div className="card stat"><small>Despesas</small><strong>{brlCentavos(resumo.despesas)}</strong></div>
        <div className="card stat">
          <small>Saldo</small>
          <strong className={resumo.saldo >= 0 ? "pos" : "neg"}>{brlCentavos(resumo.saldo)}</strong>
        </div>
        <div className="card stat"><small>Parcelas de dívidas</small><strong>{brlCentavos(resumo.parcelasDividas)}</strong></div>
      </div>

      {resumo.porMes.length > 1 && (
        <div className="card">
          <h2>Mês a mês</h2>
          <table>
            <thead>
              <tr><th>Mês</th><th className="num">Receitas</th><th className="num">Despesas</th><th className="num">Saldo</th></tr>
            </thead>
            <tbody>
              {resumo.porMes.map((m) => (
                <tr key={m.mes}>
                  <td>{m.rotulo}</td>
                  <td className="num">{brlCentavos(m.receitas)}</td>
                  <td className="num">{brlCentavos(m.despesas)}</td>
                  <td className={`num ${m.saldo >= 0 ? "pos" : "neg"}`}>{brlCentavos(m.saldo)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="card">
        <h2>Gastos por categoria</h2>
        {resumo.porCategoria.length === 0 && <p className="muted">Nenhum gasto neste período.</p>}
        {resumo.porCategoria.map((c) => (
          <div key={c.nome} style={{ marginBottom: 12 }}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <span>{c.nome}</span>
              <span>
                {brlCentavos(c.total)}
                {c.teto ? <span className="muted"> / {brlCentavos(c.teto)}</span> : null}
              </span>
            </div>
            {c.teto ? (
              <div className={`bar ${passouDoTeto(c) ? "over" : ""}`}><span style={{ width: `${percentualDoTeto(c)}%` }} /></div>
            ) : null}
          </div>
        ))}
      </div>
    </>
  );
}
