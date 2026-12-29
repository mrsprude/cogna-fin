"use client";

// Aviso no topo do Painel: despesas em aberto de qualquer mês. Vencidas, a
// conferir e as dos próximos dias ficam à vista; o resto abre com um clique.
// Parcelas de dívida não entram: são marcadas como pagas na tela Dívidas.

import { useState } from "react";
import type { Resultado } from "@/application/resultado";
import type { Categoria } from "@/domain/categoria";
import { contasAPagar, DIAS_DE_AVISO } from "@/domain/contasAPagar";
import type { Lancamento } from "@/domain/lancamento";
import { type CartaoResumo, CartoesResumo } from "@/presentation/CartoesResumo";
import { brlCentavos, hojeISO, rotuloDoDia } from "@/presentation/format";
import { EtiquetaSituacao } from "./EtiquetaSituacao";

type Props = {
  contas: Lancamento[];
  categorias: Categoria[];
  onPagar: (l: Lancamento) => Promise<Resultado>;
};

export function QuadroContasAPagar({ contas, categorias, onPagar }: Props) {
  const c = contasAPagar(contas, hojeISO());
  if (c.quantidade === 0) return null;
  const aVista = [...c.vencida, ...c.conferir, ...c.proxima];
  const cartao = (titulo: string, cor: CartaoResumo["cor"], lista: Lancamento[]): CartaoResumo[] =>
    lista.length === 0
      ? []
      : [{ titulo, cor, valor: brlCentavos(lista.reduce((s, l) => s + l.valor, 0)), detalhe: `${lista.length} ${lista.length === 1 ? "conta" : "contas"}` }];
  const linhas = (lista: Lancamento[]) => (
    <ul className="contas">
      {lista.map((l) => (
        <LinhaConta key={l.id} conta={l} categoria={categorias.find((x) => x.id === l.categoriaId)?.nome} onPagar={onPagar} />
      ))}
    </ul>
  );

  return (
    <section aria-label="Contas a pagar">
      <div className="topo" style={{ marginBottom: 10 }}>
        <h2 style={{ margin: 0 }}>Contas a pagar</h2>
        <span className="muted">
          {c.quantidade} {c.quantidade === 1 ? "conta" : "contas"} · <strong style={{ color: "var(--ink)" }}>{brlCentavos(c.total)}</strong>
        </span>
      </div>
      <CartoesResumo
        rotulo="Contas a pagar por prazo"
        cartoes={[
          ...cartao("Vencidas", "vermelho", c.vencida),
          ...cartao("A conferir", "amarelo", c.conferir),
          ...cartao(`Próximos ${DIAS_DE_AVISO} dias`, "azul", c.proxima),
          ...cartao("Mais para frente", "cinza", c.depois),
        ]}
      />
      <div className="card">
      {aVista.length > 0 ? linhas(aVista) : <p className="muted" style={{ margin: 0 }}>Nenhuma conta vence nos próximos {DIAS_DE_AVISO} dias.</p>}
      {c.depois.length > 0 && (
        <details>
          <summary>
            Mais para frente: {c.depois.length} {c.depois.length === 1 ? "conta" : "contas"}
          </summary>
          {linhas(c.depois)}
        </details>
      )}
      </div>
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
      <span>{conta.descricao ?? categoria ?? "Sem descrição"}</span>
      <strong className="num">{brlCentavos(conta.valor)}</strong>
      <span className="conta-info">
        {rotuloDoDia(conta.data, hojeISO())} <EtiquetaSituacao lancamento={conta} />
      </span>
      <button type="button" className="ghost" onClick={pagar} disabled={salvando}>Marcar como paga</button>
    </li>
  );
}
