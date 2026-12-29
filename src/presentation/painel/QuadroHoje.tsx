"use client";

// Quadro "Hoje", no topo do Painel: contas e parcelas para marcar como pagas
// e o registro rápido dos gastos do dia. Não depende do período escolhido.

import { useState } from "react";
import type { Categoria } from "@/domain/categoria";
import { ehEntrada } from "@/domain/divida";
import { comFeitas, gastosDoDia, type TarefaDoDia, tarefasDoDia } from "@/domain/hoje";
import { brlCentavos, dataBR, hojeISO, rotuloDoDia } from "@/presentation/format";
import { FormGastoRapido } from "./FormGastoRapido";
import type { usePainel } from "./usePainel";

type Painel = ReturnType<typeof usePainel>;
type Props = Pick<Painel, "contas" | "dividas" | "gastosHoje" | "feitas" | "categorias" | "lancar" | "marcarTarefa" | "desfazerTarefa"> & {
  usuarioId: string | null;
  falhou: boolean;
};

export function QuadroHoje({ contas, dividas, gastosHoje, feitas, categorias, usuarioId, falhou, lancar, marcarTarefa, desfazerTarefa }: Props) {
  const hoje = hojeISO();
  const nomeDaCategoria = (id: string | null) => categorias.find((c) => c.id === id)?.nome;
  const carregando = gastosHoje === null;
  const pendentes = tarefasDoDia(contas, dividas, hoje);
  const linhas = comFeitas(pendentes, feitas);
  const gastos = gastosDoDia(gastosHoje ?? [], hoje);

  return (
    <section className="hoje" aria-labelledby="titulo-hoje">
      <div className="topo">
        <h2 id="titulo-hoje">Hoje</h2>
        <span className="muted">{dataBR(hoje)}</span>
      </div>
      <div className="hoje-grade">
        <div className="card">
          <h3>Contas para pagar</h3>
          {carregando && !falhou && <span className="esqueleto" style={{ height: 88 }} aria-label="Carregando as contas de hoje" />}
          {carregando && falhou && <p className="muted">Não foi possível carregar as contas de hoje.</p>}
          {!carregando && linhas.length === 0 && <p className="muted">Nenhuma conta para pagar hoje.</p>}
          {linhas.length > 0 && (
            <>
              <ul className="tarefas">
                {linhas.map(({ tarefa, feita }) => (
                  <LinhaTarefa
                    key={tarefa.chave}
                    tarefa={tarefa}
                    feita={feita}
                    hoje={hoje}
                    categoria={tarefa.origem === "conta" ? nomeDaCategoria(tarefa.lancamento.categoriaId) : undefined}
                    onMarcar={marcarTarefa}
                    onDesfazer={desfazerTarefa}
                  />
                ))}
              </ul>
              <p className="muted hoje-total" role="status">
                {pendentes.length === 0
                  ? "Tudo pago por hoje!"
                  : <>Falta pagar <strong>{brlCentavos(pendentes.reduce((s, t) => s + t.valor, 0))}</strong></>}
              </p>
            </>
          )}
        </div>

        <div className="card">
          <h3>Gastei hoje</h3>
          <FormGastoRapido categorias={categorias} usuarioId={usuarioId} onLancar={(entrada) => lancar(entrada, false)} />
          {gastos.itens.length > 0 && (
            <>
              <ul className="contas">
                {gastos.itens.map((g) => {
                  const categoria = nomeDaCategoria(g.categoriaId);
                  return (
                    <li key={g.id}>
                      <span>{g.descricao ?? categoria ?? "Sem descrição"}</span>
                      <strong className="num">{brlCentavos(g.valor)}</strong>
                      {g.descricao && categoria && <span className="conta-info">{categoria}</span>}
                    </li>
                  );
                })}
              </ul>
              <p className="muted hoje-total">Total de hoje <strong>{brlCentavos(gastos.total)}</strong></p>
            </>
          )}
          {!carregando && gastos.itens.length === 0 && <p className="muted">Nenhum gasto registrado hoje.</p>}
        </div>
      </div>
    </section>
  );
}

type PropsLinha = {
  tarefa: TarefaDoDia;
  feita: boolean;
  hoje: string;
  categoria?: string;
  onMarcar: Painel["marcarTarefa"];
  onDesfazer: Painel["desfazerTarefa"];
};

function LinhaTarefa({ tarefa, feita, hoje, categoria, onMarcar, onDesfazer }: PropsLinha) {
  const [salvando, setSalvando] = useState(false);
  const titulo = tarefa.origem === "conta" ? tarefa.lancamento.descricao ?? categoria ?? "Sem descrição" : tarefa.divida.credor;
  const parcela = tarefa.origem === "conta" ? null : ehEntrada(tarefa.parcela) ? "Entrada" : `Parcela ${tarefa.parcela.numero}/${tarefa.quantidadeParcelas}`;
  const atrasada = tarefa.vencimento < hoje;
  const agendada = tarefa.origem === "conta" && tarefa.lancamento.situacao === "scheduled";
  const dia = rotuloDoDia(tarefa.vencimento, hoje).toLowerCase();
  const prazo = !atrasada ? `${agendada ? "agendada para" : "vence"} hoje` : agendada ? `agendada para ${dia}: confira se foi paga` : `venceu ${dia === "ontem" ? dia : `em ${dia}`}`;

  async function alternar() {
    setSalvando(true);
    await (feita ? onDesfazer(tarefa) : onMarcar(tarefa));
    setSalvando(false);
  }

  return (
    <li className={feita ? "feita" : undefined}>
      <label>
        <input type="checkbox" checked={feita} disabled={salvando} onChange={alternar} />
        <span className="tarefa-texto">
          <span className="tarefa-titulo">{titulo}</span>
          <span className={atrasada && !feita ? "neg" : "muted"}>
            {parcela && `${parcela} · `}{feita ? "paga" : prazo}
          </span>
        </span>
        <strong className="num">{brlCentavos(tarefa.valor)}</strong>
      </label>
      {feita && <button type="button" className="link" onClick={alternar} disabled={salvando} aria-label={`Desfazer: ${titulo}`}>desfazer</button>}
    </li>
  );
}
