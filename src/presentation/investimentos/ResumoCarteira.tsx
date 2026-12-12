"use client";

import { type Ativo, NOMES_TIPO_ATIVO, posicao, type TipoAtivo, totalCarteira } from "@/domain/investimento";
import { brlCentavos } from "@/presentation/format";
import { Rosca } from "@/presentation/graficos/Rosca";

// Cor fixa por tipo: a mesma cor sempre significa o mesmo tipo de investimento.
const COR_DO_TIPO: Record<TipoAtivo, number> = { fixed_income: 1, stocks: 2, fii: 3, crypto: 4, funds: 5, other: 6 };

function porTipo(ativos: Ativo[]) {
  const soma = new Map<TipoAtivo, number>();
  for (const a of ativos) soma.set(a.tipo, (soma.get(a.tipo) ?? 0) + posicao(a).valorAtual);
  return [...soma].map(([tipo, valor]) => ({ nome: NOMES_TIPO_ATIVO[tipo], valor, cor: COR_DO_TIPO[tipo] }));
}

export function ResumoCarteira({ ativos }: { ativos: Ativo[] }) {
  const t = totalCarteira(ativos);
  const diferenca = t.valorAtual - t.investido;
  return (
    <>
      <div className="grid" style={{ marginBottom: 16 }}>
        <div className="card stat"><small>Valor atual estimado</small><strong>{brlCentavos(t.valorAtual)}</strong></div>
        <div className="card stat"><small>Total investido (aportes − resgates)</small><strong>{brlCentavos(t.investido)}</strong></div>
        <div className="card stat">
          <small>Resultado estimado</small>
          <strong className={diferenca >= 0 ? "pos" : "neg"}>{brlCentavos(diferenca)}</strong>
        </div>
      </div>
      {ativos.length > 0 && (
        <div className="card">
          <h2>Carteira por tipo</h2>
          <Rosca titulo="Carteira por tipo" rotuloTotal="Valor atual" itens={porTipo(ativos)} vazio="Nenhum valor na carteira ainda." />
        </div>
      )}
    </>
  );
}
