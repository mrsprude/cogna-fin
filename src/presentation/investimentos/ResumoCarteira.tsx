"use client";

import { type Ativo, totalCarteira } from "@/domain/investimento";
import { brlCentavos } from "@/presentation/format";

export function ResumoCarteira({ ativos }: { ativos: Ativo[] }) {
  const t = totalCarteira(ativos);
  const diferenca = t.valorAtual - t.investido;
  return (
    <div className="grid" style={{ marginBottom: 16 }}>
      <div className="card stat"><small>Valor atual estimado</small><strong>{brlCentavos(t.valorAtual)}</strong></div>
      <div className="card stat"><small>Total investido (aportes − resgates)</small><strong>{brlCentavos(t.investido)}</strong></div>
      <div className="card stat">
        <small>Resultado estimado</small>
        <strong className={diferenca >= 0 ? "pos" : "neg"}>{brlCentavos(diferenca)}</strong>
      </div>
    </div>
  );
}
