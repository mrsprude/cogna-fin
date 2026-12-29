"use client";

// Um investimento: posição, formulário de movimento e histórico.

import { useState } from "react";
import type { EntradaRegistrarMovimento } from "@/application/registrarMovimento";
import type { Resultado } from "@/application/resultado";
import {
  type Ativo,
  emOrdem,
  NOMES_TIPO_ATIVO,
  NOMES_TIPO_MOVIMENTO,
  posicao,
  type TipoMovimento,
} from "@/domain/investimento";
import { brlCentavos, dataBR, hojeISO } from "@/presentation/format";

type Props = {
  ativo: Ativo;
  onRegistrar: (entrada: EntradaRegistrarMovimento) => Promise<Resultado>;
  onExcluir: (movimentoId: string) => Promise<Resultado>;
};

export function CartaoAtivo({ ativo, onRegistrar, onExcluir }: Props) {
  const p = posicao(ativo);
  const [tipo, setTipo] = useState<TipoMovimento>("deposit");
  const [data, setData] = useState(hojeISO());
  const [valor, setValor] = useState("");

  async function registrar(e: React.FormEvent) {
    e.preventDefault();
    const r = await onRegistrar({ ativoId: ativo.id, tipo, data, valor });
    if (r.ok) setValor("");
  }

  const historico = emOrdem(ativo.movimentos).reverse();

  return (
    <div className="card">
      <div className="meta-topo">
        <div>
          <strong>{ativo.nome}</strong> <span className="badge">{NOMES_TIPO_ATIVO[ativo.tipo]}</span>
          {ativo.instituicao && <div className="muted">{ativo.instituicao}</div>}
        </div>
        <div style={{ textAlign: "right", marginLeft: "auto" }}>
          <div className="muted" style={{ fontSize: ".8rem" }}>Valor atual estimado</div>
          <strong>{brlCentavos(p.valorAtual)}</strong>
        </div>
      </div>

      <div className="muted" style={{ fontSize: ".85rem", marginTop: 8 }}>
        Investido: {brlCentavos(p.investido)}
        {p.ultimoSaldo ? (
          <>
            {" "}· Último saldo: {brlCentavos(p.ultimoSaldo.valor)} em {dataBR(p.ultimoSaldo.data)} · Rendimento:{" "}
            <span className={p.rendimento !== null && p.rendimento < 0 ? "neg" : "pos"}>{brlCentavos(p.rendimento ?? 0)}</span>
          </>
        ) : (
          " · Informe o saldo para ver o rendimento"
        )}
      </div>

      <form className="row" onSubmit={registrar} style={{ marginTop: 12 }}>
        <label>
          Movimento
          <select value={tipo} onChange={(e) => setTipo(e.target.value as TipoMovimento)}>
            <option value="deposit">Aporte</option>
            <option value="withdrawal">Resgate</option>
            <option value="balance">Saldo atual</option>
          </select>
        </label>
        <label>
          Data
          <input type="date" required value={data} onChange={(e) => setData(e.target.value)} />
        </label>
        <label>
          Valor (R$)
          <input required inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} style={{ width: 130 }} />
        </label>
        <button>Registrar</button>
      </form>

      {historico.length > 0 && (
        <details open={historico.length <= 5}>
          <summary>Histórico ({historico.length})</summary>
          <ul className="contas">
            {historico.map((m) => (
              <li key={m.id}>
                <span>{NOMES_TIPO_MOVIMENTO[m.tipo]}</span>
                <strong className="num">{brlCentavos(m.valor)}</strong>
                <span className="conta-info">{dataBR(m.data)}</span>
                <button
                  type="button"
                  className="ghost perigo"
                  onClick={() => {
                    if (confirm(`Excluir ${NOMES_TIPO_MOVIMENTO[m.tipo].toLowerCase()} de ${dataBR(m.data)}?`)) onExcluir(m.id);
                  }}
                >
                  Excluir
                </button>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
