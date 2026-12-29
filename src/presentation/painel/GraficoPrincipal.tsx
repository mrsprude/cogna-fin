"use client";

// Rosca grande do Painel: quanto das receitas do período já foi gasto (arco
// roxo → rosa) e quanto ainda está disponível (cinza). No meio, o total gasto.

import { useId } from "react";
import { fracaoGasta, type Resumo } from "@/domain/resumo";
import { brlCentavos } from "@/presentation/format";
import { porcento } from "@/presentation/graficos/fatias";

const R = 56;
const ESPESSURA = 11;
const VOLTA = 2 * Math.PI * R;

/** Valores longos ("R$ 123.456,78") diminuem para caber dentro do anel. */
const tamanhoDoTotal = (texto: string) => Math.min(15, 180 / texto.length);

type Props = { resumo: Resumo | null; titulo: string; falhou: boolean };

export function GraficoPrincipal({ resumo, titulo, falhou }: Props) {
  const gradiente = useId();
  if (!resumo) {
    if (falhou) return <section className="card vazio"><p>Não foi possível carregar o resumo de {titulo}.</p></section>;
    return (
      <section className="principal" aria-busy="true" aria-label="Carregando o resumo">
        <span className="esqueleto" style={{ width: 250, height: 250, borderRadius: "50%", margin: "10px auto" }} />
        <span className="esqueleto" style={{ height: 64, marginTop: 20 }} />
      </section>
    );
  }

  const { receitas, despesas, saldo } = resumo;
  const fracao = fracaoGasta(receitas, despesas);
  const arco = Math.min(1, fracao) * VOLTA;
  const semReceitas = receitas === 0;

  return (
    <section className="principal" aria-label={`Resumo de ${titulo}`}>
      <svg
        viewBox="0 0 140 140"
        className="rosca-grande"
        role="img"
        aria-label={`Total gasto em ${titulo}: ${brlCentavos(despesas)}${semReceitas ? "" : `, ${porcento(fracao)} das receitas`}`}
      >
        <defs>
          <linearGradient id={gradiente} x1="140" y1="70" x2="0" y2="70" gradientUnits="userSpaceOnUse">
            <stop offset="15%" stopColor="var(--grad-1)" />
            <stop offset="85%" stopColor="var(--grad-2)" />
          </linearGradient>
        </defs>
        <circle cx="70" cy="70" r={R} fill="none" stroke="var(--line-strong)" strokeOpacity={0.55} strokeWidth={ESPESSURA} />
        {arco > 0 && (
          // Girado para o arco começar no topo. O gradiente gira junto: x=140 vira o topo da tela.
          <circle
            className="arco"
            cx="70"
            cy="70"
            r={R}
            fill="none"
            stroke={`url(#${gradiente})`}
            strokeWidth={ESPESSURA}
            strokeLinecap={fracao < 1 ? "round" : "butt"}
            strokeDasharray={`${arco} ${VOLTA}`}
            transform="rotate(-90 70 70)"
          />
        )}
        <text x="70" y="72" textAnchor="middle" className="total" style={{ fontSize: tamanhoDoTotal(brlCentavos(despesas)) }}>{brlCentavos(despesas)}</text>
        <text x="70" y="83" textAnchor="middle" className="legenda-total">gastos em {titulo}</text>
      </svg>

      {receitas > 0 && (
        <ul className="legenda-principal">
          <li><span className="ponto gasto" aria-hidden /> Gasto <span className="muted">{porcento(fracao)}</span></li>
          <li><span className="ponto" aria-hidden /> Disponível <span className="muted">{porcento(Math.max(0, 1 - fracao))}</span></li>
        </ul>
      )}
      {fracao > 1 && !semReceitas && <p className="neg">⚠ Os gastos passaram das receitas em {brlCentavos(-saldo)}.</p>}
      {semReceitas && (
        <p className="muted">
          {despesas > 0 ? "Sem receitas lançadas neste período para comparar." : "Nenhuma receita ou despesa neste período ainda."}
        </p>
      )}

      <dl className="trio">
        <div><dt>Receitas</dt><dd className="pos">{brlCentavos(receitas)}</dd></div>
        <div><dt>Despesas</dt><dd>{brlCentavos(despesas)}</dd></div>
        <div><dt>Saldo</dt><dd className={saldo >= 0 ? "pos" : "neg"}>{brlCentavos(saldo)}</dd></div>
      </dl>
    </section>
  );
}
