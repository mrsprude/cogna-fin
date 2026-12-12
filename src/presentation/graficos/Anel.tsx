"use client";

// Anel de progresso: uma única proporção (ex.: quanto já foi pago).
// Trilho cinza + arco na cor do app; vermelho quando passa de 100%.

import { porcento } from "./fatias";

const R = 50;
const VOLTA = 2 * Math.PI * R;

/** Só o desenho do anel, com a porcentagem no meio. */
/** `texto` troca a porcentagem do meio (ex.: "—" quando não há base para calcular). */
type PropsSvg = {
  fracao: number;
  rotulo: string;
  texto?: string;
  className?: string;
  /** "normal": cor do app (vermelho acima de 100%); "neutro": cinza, para algo encerrado. */
  estilo?: "normal" | "neutro";
};

export function AnelSvg({ fracao, rotulo, texto, className = "rosca", estilo = "normal" }: PropsSvg) {
  const passou = fracao > 1;
  const preenchido = Math.min(1, Math.max(0, fracao)) * VOLTA;
  return (
    <svg viewBox="0 0 140 140" className={className} role="img" aria-label={`${rotulo}: ${texto ?? porcento(fracao)}`}>
      <circle cx="70" cy="70" r={R} fill="none" stroke="var(--line)" strokeWidth={14} />
      <circle
        cx="70"
        cy="70"
        r={R}
        fill="none"
        stroke={estilo === "neutro" ? "var(--muted)" : passou ? "var(--bad)" : "var(--accent)"}
        strokeWidth={14}
        strokeLinecap="round"
        strokeDasharray={`${preenchido} ${VOLTA}`}
        transform="rotate(-90 70 70)"
      />
      <text x="70" y="78" textAnchor="middle" className="anel-pct">{texto ?? porcento(fracao)}</text>
    </svg>
  );
}

type Props = { titulo: string; fracao: number; legenda: React.ReactNode; alerta?: string; texto?: string };

export function Anel({ titulo, fracao, legenda, alerta, texto }: Props) {
  return (
    <figure className="grafico" aria-label={titulo}>
      <AnelSvg fracao={fracao} rotulo={titulo} texto={texto} />
      <figcaption>
        <strong className="grafico-titulo">{titulo}</strong>
        <div className="muted">{legenda}</div>
        {fracao > 1 && alerta && <p className="neg">⚠ {alerta}</p>}
      </figcaption>
    </figure>
  );
}
