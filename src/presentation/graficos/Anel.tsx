"use client";

// Anel de progresso: uma única proporção (ex.: quanto já foi pago).
// Trilho cinza + arco na cor do app; vermelho quando passa de 100%.

import { porcento } from "./fatias";

const R = 50;
const VOLTA = 2 * Math.PI * R;

type Props = { titulo: string; fracao: number; legenda: React.ReactNode; alerta?: string };

export function Anel({ titulo, fracao, legenda, alerta }: Props) {
  const passou = fracao > 1;
  const preenchido = Math.min(1, Math.max(0, fracao)) * VOLTA;
  return (
    <figure className="grafico" aria-label={titulo}>
      <svg viewBox="0 0 140 140" className="rosca" role="img" aria-label={`${titulo}: ${porcento(fracao)}`}>
        <circle cx="70" cy="70" r={R} fill="none" stroke="var(--line)" strokeWidth={14} />
        <circle
          cx="70"
          cy="70"
          r={R}
          fill="none"
          stroke={passou ? "var(--bad)" : "var(--accent)"}
          strokeWidth={14}
          strokeLinecap="round"
          strokeDasharray={`${preenchido} ${VOLTA}`}
          transform="rotate(-90 70 70)"
        />
        <text x="70" y="78" textAnchor="middle" className="anel-pct">{porcento(fracao)}</text>
      </svg>
      <figcaption>
        <strong className="grafico-titulo">{titulo}</strong>
        <div className="muted">{legenda}</div>
        {passou && alerta && <p className="neg">⚠ {alerta}</p>}
      </figcaption>
    </figure>
  );
}
