"use client";

import { useState } from "react";
import type { EntradaEditarDivida } from "@/application/editarDivida";
import type { EntradaRenegociarDivida } from "@/application/renegociarDivida";
import type { Resultado } from "@/application/resultado";
import { type Divida, ehEntrada, type Parcela, parcelasPagas, type StatusDivida } from "@/domain/divida";
import { brlCentavos, dataBR } from "@/presentation/format";
import { FormEditarDivida } from "./FormEditarDivida";
import { FormRenegociacao } from "./FormRenegociacao";

const STATUS: Record<StatusDivida, string> = { open: "em aberto", renegotiated: "renegociada", paid: "quitada" };

type Props = {
  divida: Divida;
  renegociando: boolean;
  onAbrirRenegociacao: () => void;
  onFecharRenegociacao: () => void;
  onRenegociar: (entrada: EntradaRenegociarDivida) => Promise<Resultado>;
  onPagar: (divida: Divida, parcela: Parcela) => void;
  onEditar: (dividaId: string, entrada: EntradaEditarDivida) => Promise<Resultado>;
  onRemover: (divida: Divida) => Promise<Resultado>;
  onDesfazer: (divida: Divida) => Promise<Resultado>;
  onDesmarcar: (divida: Divida, parcela: Parcela) => Promise<Resultado>;
};

/** Aviso usado ao remover ou desfazer: parcelas pagas somem das despesas do Painel. */
function avisoPagas(d: Divida): string {
  const pagas = parcelasPagas(d);
  if (pagas.length === 0) return "";
  const total = pagas.reduce((s, p) => s + p.valor, 0);
  return `\n\nAtenção: ${pagas.length === 1 ? "1 parcela já paga" : `${pagas.length} parcelas já pagas`} (${brlCentavos(total)}) também ${pagas.length === 1 ? "sairá" : "sairão"} das despesas do Painel.`;
}

export function CartaoDivida(props: Props) {
  const { divida: d, renegociando, onAbrirRenegociacao, onFecharRenegociacao, onRenegociar, onPagar } = props;
  const [editando, setEditando] = useState(false);

  async function remover() {
    if (window.confirm(`Remover a dívida com ${d.credor}? As renegociações e parcelas dela também serão apagadas.${avisoPagas(d)}`)) {
      await props.onRemover(d);
    }
  }

  async function desfazer() {
    if (window.confirm(`Desfazer a renegociação da dívida com ${d.credor}? As parcelas serão apagadas e a dívida volta a "em aberto".${avisoPagas(d)}`)) {
      await props.onDesfazer(d);
    }
  }

  async function desmarcar(p: Parcela) {
    if (window.confirm(`Desmarcar ${ehEntrada(p) ? "a entrada" : `a parcela ${p.numero}`} (${brlCentavos(p.valor)}) como paga?`)) await props.onDesmarcar(d, p);
  }

  if (editando) {
    return (
      <div className="card">
        <h2>Editar dívida</h2>
        <FormEditarDivida
          divida={d}
          onCancelar={() => setEditando(false)}
          onSalvar={async (e) => {
            const r = await props.onEditar(d.id, e);
            if (r.ok) setEditando(false);
            return r;
          }}
        />
      </div>
    );
  }

  return (
    <div className="card">
      <div className="meta-topo">
        <div>
          <strong>{d.credor}</strong> <span className="badge">{STATUS[d.status]}</span>
          {d.descricao && <div className="muted">{d.descricao}</div>}
        </div>
        <div style={{ textAlign: "right", marginLeft: "auto" }}>
          <div className="muted" style={{ fontSize: ".8rem" }}>Valor original</div>
          <strong>{brlCentavos(d.valorOriginal)}</strong>
        </div>
      </div>

      {!renegociando && (
        <div className="meta-acoes" style={{ marginTop: 8 }}>
          {d.status === "open" && <button className="ghost" onClick={onAbrirRenegociacao}>Registrar renegociação</button>}
          <button type="button" className="ghost" onClick={() => setEditando(true)}>Editar</button>
          <button type="button" className="ghost perigo" onClick={remover}>Remover</button>
        </div>
      )}

      {renegociando && <FormRenegociacao divida={d} onSalvar={onRenegociar} onCancelar={onFecharRenegociacao} />}

      {d.negociacoes.map((n) => (
        <div key={n.id} style={{ marginTop: 12 }}>
          <div className="muted" style={{ fontSize: ".85rem" }}>
            Renegociada em {dataBR(n.negociadaEm)} ·{" "}
            {n.modo === "lump_sum" ? "à vista" : `${n.parcelas.some(ehEntrada) ? "entrada + " : "parcelada em "}${n.quantidadeParcelas}x`} · total {brlCentavos(n.total)}
            {" · "}
            <button type="button" className="link perigo" onClick={desfazer}>Desfazer renegociação</button>
          </div>
          {/* Listas longas começam fechadas, para o cartão não ficar enorme no celular. */}
          <details open={n.parcelas.length <= 6}>
            <summary>
              {n.parcelas.filter((p) => p.pagaEm).length} de {n.parcelas.length} {n.parcelas.length === 1 ? "pagamento feito" : "pagamentos feitos"}
            </summary>
            <ul className="contas">
              {n.parcelas.map((p) => (
                <li key={p.id}>
                  <span>{ehEntrada(p) ? "Entrada" : `Parcela ${p.numero}/${n.quantidadeParcelas}`}</span>
                  <strong className="num">{brlCentavos(p.valor)}</strong>
                  <span className="conta-info">
                    {dataBR(p.vencimento)}
                    {p.pagaEm && <span className="badge status-done">paga em {dataBR(p.pagaEm)}</span>}
                  </span>
                  {p.pagaEm ? (
                    <button type="button" className="link" onClick={() => desmarcar(p)}>desmarcar</button>
                  ) : (
                    <button type="button" className="ghost" onClick={() => onPagar(d, p)}>Marcar como paga</button>
                  )}
                </li>
              ))}
            </ul>
          </details>
        </div>
      ))}
    </div>
  );
}
