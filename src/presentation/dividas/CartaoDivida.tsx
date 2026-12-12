"use client";

import type { EntradaRenegociarDivida } from "@/application/renegociarDivida";
import type { Resultado } from "@/application/resultado";
import type { Divida, Parcela, StatusDivida } from "@/domain/divida";
import { brlCentavos, dataBR } from "@/presentation/format";
import { FormRenegociacao } from "./FormRenegociacao";

const STATUS: Record<StatusDivida, string> = { open: "em aberto", renegotiated: "renegociada", paid: "quitada" };

type Props = {
  divida: Divida;
  renegociando: boolean;
  onAbrirRenegociacao: () => void;
  onFecharRenegociacao: () => void;
  onRenegociar: (entrada: EntradaRenegociarDivida) => Promise<Resultado>;
  onPagar: (divida: Divida, parcela: Parcela) => void;
};

export function CartaoDivida({ divida: d, renegociando, onAbrirRenegociacao, onFecharRenegociacao, onRenegociar, onPagar }: Props) {
  return (
    <div className="card">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div>
          <strong>{d.credor}</strong> <span className="badge">{STATUS[d.status]}</span>
          {d.descricao && <div className="muted">{d.descricao}</div>}
        </div>
        <div style={{ textAlign: "right" }}>
          <div className="muted" style={{ fontSize: ".8rem" }}>Valor original</div>
          <strong>{brlCentavos(d.valorOriginal)}</strong>
        </div>
      </div>

      {d.status === "open" && !renegociando && (
        <p><button className="ghost" onClick={onAbrirRenegociacao}>Registrar renegociação</button></p>
      )}

      {renegociando && <FormRenegociacao divida={d} onSalvar={onRenegociar} onCancelar={onFecharRenegociacao} />}

      {d.negociacoes.map((n) => (
        <div key={n.id} style={{ marginTop: 12 }}>
          <div className="muted" style={{ fontSize: ".85rem" }}>
            Renegociada em {dataBR(n.negociadaEm)} ·{" "}
            {n.modo === "lump_sum" ? "à vista" : `parcelada em ${n.quantidadeParcelas}x`} · total {brlCentavos(n.total)}
          </div>
          <table>
            <tbody>
              {n.parcelas.map((p) => (
                <tr key={p.id}>
                  <td>{p.numero}/{n.quantidadeParcelas}</td>
                  <td>{dataBR(p.vencimento)}</td>
                  <td className="num">{brlCentavos(p.valor)}</td>
                  <td className="num">
                    {p.pagaEm ? (
                      <span className="badge">paga em {dataBR(p.pagaEm)}</span>
                    ) : (
                      <button className="ghost" onClick={() => onPagar(d, p)}>Marcar como paga</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  );
}
