"use client";

// Aviso no topo do Painel: despesas em aberto de qualquer mês. Vencidas, a
// conferir e as dos próximos dias ficam à vista; o resto abre com um clique.
// Parcelas de dívida não entram: são marcadas como pagas na tela Dívidas.

import { useState } from "react";
import type { Resultado } from "@/application/resultado";
import type { Categoria } from "@/domain/categoria";
import { contasAPagar, DIAS_DE_AVISO } from "@/domain/contasAPagar";
import type { Lancamento } from "@/domain/lancamento";
import { brlCentavos, dataBR, hojeISO } from "@/presentation/format";
import { EtiquetaSituacao } from "./EtiquetaSituacao";

type Props = {
  contas: Lancamento[];
  categorias: Categoria[];
  onPagar: (l: Lancamento) => Promise<Resultado>;
};

export function QuadroContasAPagar({ contas, categorias, onPagar }: Props) {
  const c = contasAPagar(contas, hojeISO());
  if (c.quantidade === 0) return null;
  const atrasadas = c.vencida.length + c.conferir.length;
  const aVista = [...c.vencida, ...c.conferir, ...c.proxima];
  const linhas = (lista: Lancamento[]) => (
    <ul className="contas">
      {lista.map((l) => (
        <LinhaConta key={l.id} conta={l} categoria={categorias.find((x) => x.id === l.categoriaId)?.nome} onPagar={onPagar} />
      ))}
    </ul>
  );

  return (
    <section className={`card contas-a-pagar ${atrasadas > 0 ? "com-atraso" : ""}`} aria-label="Contas a pagar">
      <div className="row" style={{ justifyContent: "space-between" }}>
        <h2 style={{ margin: 0 }}>Contas a pagar</h2>
        <span>
          {c.quantidade} {c.quantidade === 1 ? "conta" : "contas"} · <strong>{brlCentavos(c.total)}</strong>
        </span>
      </div>
      {aVista.length > 0 ? linhas(aVista) : <p className="muted">Nenhuma conta vence nos próximos {DIAS_DE_AVISO} dias.</p>}
      {c.depois.length > 0 && (
        <details>
          <summary>
            Mais para frente: {c.depois.length} {c.depois.length === 1 ? "conta" : "contas"}
          </summary>
          {linhas(c.depois)}
        </details>
      )}
    </section>
  );
}

type PropsLinha = { conta: Lancamento; categoria?: string; onPagar: Props["onPagar"] };

function LinhaConta({ conta, categoria, onPagar }: PropsLinha) {
  const [salvando, setSalvando] = useState(false);

  async function pagar() {
    setSalvando(true);
    await onPagar(conta);
    setSalvando(false);
  }

  return (
    <li>
      <span className="muted">{dataBR(conta.data)}</span>
      <span>
        {conta.descricao ?? categoria ?? "Sem descrição"} <EtiquetaSituacao lancamento={conta} />
      </span>
      <strong className="num">{brlCentavos(conta.valor)}</strong>
      <button type="button" className="ghost" onClick={pagar} disabled={salvando}>Marcar como paga</button>
    </li>
  );
}
