"use client";

// Uma meta: anel de progresso (se tiver valor alvo), situação, prazo e ações.

import { useState } from "react";
import type { EntradaEditarMeta } from "@/application/editarMeta";
import type { Resultado } from "@/application/resultado";
import {
  alvoAtingido,
  faltaParaAlvo,
  type Meta,
  NOMES_STATUS_META,
  NOMES_TIPO_META,
  prazoVencido,
  progressoDaMeta,
  type StatusMeta,
} from "@/domain/meta";
import { brlCentavos, centavosParaTexto, dataBR, hojeISO } from "@/presentation/format";
import { AnelSvg } from "@/presentation/graficos/Anel";
import { porcento } from "@/presentation/graficos/fatias";
import { FormMeta } from "./FormMeta";

type Props = {
  meta: Meta;
  onEditar: (id: string, entrada: EntradaEditarMeta) => Promise<Resultado>;
  onAtualizarValor: (id: string, valor: string) => Promise<Resultado>;
  onMudarStatus: (id: string, status: StatusMeta) => Promise<Resultado>;
  onRemover: (id: string) => Promise<Resultado>;
};

export function CartaoMeta({ meta, onEditar, onAtualizarValor, onMudarStatus, onRemover }: Props) {
  const [editando, setEditando] = useState(false);
  const [valor, setValor] = useState(centavosParaTexto(meta.valorAtual));
  const [erroValor, setErroValor] = useState<string | null>(null);
  const progresso = progressoDaMeta(meta);
  const falta = faltaParaAlvo(meta);
  const vencida = prazoVencido(meta, hojeISO());

  if (editando) {
    return (
      <div className="card">
        <FormMeta
          titulo="Editar meta"
          inicial={meta}
          rotuloBotao="Salvar"
          onCancelar={() => setEditando(false)}
          onSalvar={async (entrada) => {
            const r = await onEditar(meta.id, entrada);
            if (r.ok) setEditando(false);
            return r;
          }}
        />
      </div>
    );
  }

  async function salvarValor(e: React.FormEvent) {
    e.preventDefault();
    setErroValor(null);
    const r = await onAtualizarValor(meta.id, valor);
    if (!r.ok) setErroValor(r.erro);
  }

  async function remover() {
    if (window.confirm(`Remover a meta "${meta.titulo}"? Isso não pode ser desfeito.`)) await onRemover(meta.id);
  }

  return (
    <div className={`card meta meta-${meta.status}`}>
      {progresso !== null && (
        <AnelSvg
          // Passar do alvo é bom, exceto em "Limite de gastos": aí o anel fica vermelho.
          fracao={meta.tipo === "spending_limit" ? progresso : Math.min(progresso, 1)}
          texto={porcento(progresso)}
          rotulo={`Progresso de ${meta.titulo}`}
          className="anel-meta"
          estilo={meta.status === "active" ? "normal" : "neutro"}
        />
      )}
      <div className="meta-corpo">
        <div className="meta-topo">
          <strong className="meta-titulo">{meta.titulo}</strong>
          <span className={`badge status-${meta.status}`}>{meta.status === "done" ? "✓ " : ""}{NOMES_STATUS_META[meta.status]}</span>
        </div>
        <div className="muted meta-info">
          {NOMES_TIPO_META[meta.tipo]}
          {meta.prazo && (
            <span className={vencida ? "neg" : undefined}> · prazo {dataBR(meta.prazo)}{vencida ? " (vencido)" : ""}</span>
          )}
        </div>
        {meta.valorAlvo !== null && (
          <p className="meta-valores">
            <strong>{brlCentavos(meta.valorAtual)}</strong> de {brlCentavos(meta.valorAlvo)}
            {falta !== null && falta > 0 && <span className="muted"> · faltam {brlCentavos(falta)}</span>}
          </p>
        )}
        {meta.observacoes && <p className="muted meta-obs">{meta.observacoes}</p>}
        {meta.status === "active" && alvoAtingido(meta) && meta.tipo !== "spending_limit" && (
          <p className="pos">🎉 Alvo atingido! Que tal marcar como concluída?</p>
        )}
        {meta.status === "active" && alvoAtingido(meta) && meta.tipo === "spending_limit" && (
          <p className="neg">⚠ O limite de gastos foi ultrapassado.</p>
        )}

        {meta.status === "active" && meta.valorAlvo !== null && (
          <form className="row" onSubmit={salvarValor} style={{ marginTop: 8 }}>
            <label>
              {meta.tipo === "spending_limit" ? "Já gastamos (R$)" : meta.tipo === "debt_payoff" ? "Já pagamos (R$)" : "Já juntamos (R$)"}
              <input inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} style={{ width: 130 }} />
            </label>
            <button className="ghost">Atualizar valor</button>
          </form>
        )}
        {erroValor && <p className="error" style={{ margin: "6px 0 0" }}>{erroValor}</p>}

        <div className="meta-acoes">
          {meta.status === "active" ? (
            <>
              <button type="button" onClick={() => onMudarStatus(meta.id, "done")}>Concluir</button>
              <button type="button" className="ghost" onClick={() => onMudarStatus(meta.id, "dropped")}>Desistir</button>
            </>
          ) : (
            <button type="button" className="ghost" onClick={() => onMudarStatus(meta.id, "active")}>Reativar</button>
          )}
          <button type="button" className="ghost" onClick={() => setEditando(true)}>Editar</button>
          <button type="button" className="ghost perigo" onClick={remover}>Remover</button>
        </div>
      </div>
    </div>
  );
}
