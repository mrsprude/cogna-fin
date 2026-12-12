"use client";

// Gráfico de rosca (círculo com furo) em SVG, sem biblioteca.
// No meio: o total, ou a fatia sob o mouse. Ao lado: legenda com nome, valor e
// porcentagem — os números ficam sempre escritos, a cor não carrega sozinha.

import { useState } from "react";
import { brlCentavos } from "@/presentation/format";
import { fatias, type ItemGrafico, porcento } from "./fatias";

const R = 50; // raio do anel
const ESPESSURA = 16;
const VOLTA = 2 * Math.PI * R;
const VAO = 1.6; // espaço entre fatias (≈ 2px na tela)

type Props = { titulo: string; itens: ItemGrafico[]; rotuloTotal: string; vazio: string };

export function Rosca({ titulo, itens, rotuloTotal, vazio }: Props) {
  const [ativa, setAtiva] = useState<number | null>(null);
  const lista = fatias(itens);
  const total = lista.reduce((s, f) => s + f.valor, 0);
  if (lista.length === 0) return <p className="muted">{vazio}</p>;
  const destaque = ativa === null ? null : lista[ativa];

  return (
    <figure className="grafico" aria-label={titulo}>
      <svg viewBox="0 0 140 140" className="rosca" role="img" aria-label={`${titulo}: ${lista.map((f) => `${f.nome} ${porcento(f.fracao)}`).join(", ")}`}>
        <circle cx="70" cy="70" r={R} fill="none" stroke="var(--line)" strokeWidth={ESPESSURA} opacity={lista.length === 1 ? 0 : 0.4} />
        {lista.map((f, i) => {
          const comprimento = Math.max(0, f.fracao * VOLTA - (lista.length > 1 ? VAO : 0));
          return (
            <circle
              key={f.nome}
              cx="70"
              cy="70"
              r={R}
              fill="none"
              stroke={`var(--serie-${f.cor})`}
              strokeWidth={ativa === i ? ESPESSURA + 4 : ESPESSURA}
              strokeDasharray={`${comprimento} ${VOLTA}`}
              strokeDashoffset={-f.inicio * VOLTA}
              transform="rotate(-90 70 70)"
              opacity={ativa === null || ativa === i ? 1 : 0.35}
              onMouseEnter={() => setAtiva(i)}
              onMouseLeave={() => setAtiva(null)}
            />
          );
        })}
        <text x="70" y="64" textAnchor="middle" className="rosca-rotulo">{destaque ? destaque.nome : rotuloTotal}</text>
        <text x="70" y="82" textAnchor="middle" className="rosca-valor">{brlCentavos(destaque ? destaque.valor : total)}</text>
      </svg>
      <figcaption>
        <ul className="legenda">
          {lista.map((f, i) => (
            <li
              key={f.nome}
              className={ativa === i ? "ativa" : undefined}
              onMouseEnter={() => setAtiva(i)}
              onMouseLeave={() => setAtiva(null)}
            >
              <span className="marca" style={{ background: `var(--serie-${f.cor})` }} aria-hidden />
              <span className="nome">{f.nome}</span>
              <span className="valor">{brlCentavos(f.valor)}</span>
              <span className="pct">{porcento(f.fracao)}</span>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
