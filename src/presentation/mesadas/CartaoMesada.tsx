"use client";

// Uma mesada no mês: anel de quanto já foi gasto, saldo e os gastos do mês.

import { useState } from "react";
import type { Resultado } from "@/application/resultado";
import type { EntradaMesada } from "@/application/salvarMesada";
import type { Lancamento } from "@/domain/lancamento";
import { type Mesada, situacaoDaMesada } from "@/domain/mesada";
import { brlCentavos, dataBR } from "@/presentation/format";
import { AnelSvg } from "@/presentation/graficos/Anel";
import { FormMesada } from "./FormMesada";

type Props = {
  mesada: Mesada;
  lancamentosDoMes: Lancamento[];
  onEditar: (id: string, e: EntradaMesada) => Promise<Resultado>;
  onDefinirAtiva: (id: string, ativa: boolean) => Promise<Resultado>;
  onRemover: (id: string) => Promise<Resultado>;
};

export function CartaoMesada({ mesada, lancamentosDoMes, onEditar, onDefinirAtiva, onRemover }: Props) {
  const [editando, setEditando] = useState(false);
  const s = situacaoDaMesada(mesada, lancamentosDoMes);

  async function remover() {
    const aviso = s.gastos.length > 0 ? " Os gastos ligados a ela continuam no Painel como despesas comuns." : "";
    if (window.confirm(`Remover a mesada de ${mesada.pessoa}?${aviso}`)) await onRemover(mesada.id);
  }

  return (
    <div className={`card meta ${mesada.ativa ? "" : "meta-dropped"}`}>
      <AnelSvg
        fracao={s.fracao}
        texto={mesada.valorMensal > 0 ? undefined : "—"}
        rotulo={`Mesada de ${mesada.pessoa} já gasta`}
        className="anel-meta"
        estilo={mesada.ativa ? "normal" : "neutro"}
      />
      <div className="meta-corpo">
        {editando ? (
          <FormMesada
            inicial={mesada}
            rotuloBotao="Salvar"
            onCancelar={() => setEditando(false)}
            onSalvar={async (e) => {
              const r = await onEditar(mesada.id, e);
              if (r.ok) setEditando(false);
              return r;
            }}
          />
        ) : (
          <>
            <div className="meta-topo">
              <strong className="meta-titulo">Mesada de {mesada.pessoa}</strong>
              {!mesada.ativa && <span className="badge">Pausada</span>}
            </div>
            <p className="meta-valores">
              Gastou <strong>{brlCentavos(s.gasto)}</strong> de {brlCentavos(mesada.valorMensal)}
              {" · "}
              {s.estourou ? (
                <strong className="neg">⚠ estourou {brlCentavos(-s.saldo)}</strong>
              ) : (
                <span className="pos">sobram {brlCentavos(s.saldo)}</span>
              )}
            </p>
          </>
        )}

        {s.gastos.length > 0 ? (
          <ul className="gastos-mesada">
            {s.gastos.map((g) => (
              <li key={g.id}>
                <span className="muted">{dataBR(g.data)}</span>
                <span>{g.descricao ?? "Sem descrição"}</span>
                <span className="num">{brlCentavos(g.valor)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="muted meta-obs">Nenhum gasto desta mesada no mês.</p>
        )}

        {!editando && (
          <div className="meta-acoes">
            <button type="button" className="ghost" onClick={() => setEditando(true)}>Editar</button>
            <button type="button" className="ghost" onClick={() => onDefinirAtiva(mesada.id, !mesada.ativa)}>
              {mesada.ativa ? "Pausar" : "Reativar"}
            </button>
            <button type="button" className="ghost perigo" onClick={remover}>Remover</button>
          </div>
        )}
      </div>
    </div>
  );
}
