"use client";

// Detalhes do período aberto: parcelas de dívidas, mês a mês e gastos por
// categoria (com barra do teto).

import { passouDoTeto, percentualDoTeto, type Resumo } from "@/domain/resumo";
import { brlCentavos } from "@/presentation/format";
import { Rosca } from "@/presentation/graficos/Rosca";

export function ResumoPeriodo({ resumo, titulo }: { resumo: Resumo; titulo: string }) {
  return (
    <section className="detalhes" aria-label="Detalhes do período">
      <h2>Detalhes de {titulo}</h2>
      <p className="muted">Parcelas de dívidas no período: <strong>{brlCentavos(resumo.parcelasDividas)}</strong></p>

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
        <Rosca
          titulo="Gastos por categoria"
          rotuloTotal="Despesas"
          itens={resumo.porCategoria.map((c) => ({ nome: c.nome, valor: c.total }))}
          vazio="Nenhum gasto neste período."
        />
        {resumo.porCategoria.some((c) => c.teto) && <h2 className="secao" style={{ marginTop: 20 }}>Teto por categoria</h2>}
        {resumo.porCategoria.filter((c) => c.teto).map((c) => (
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
    </section>
  );
}
