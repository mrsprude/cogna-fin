"use client";

// Receitas e despesas do período aberto, agrupadas por dia, com filtro por categoria, tipo e
// situação (e o total do que está filtrado), e Marcar como paga, Editar e
// Remover ao tocar em cada item.
// Parcelas de dívida não aparecem aqui: são controladas na tela Dívidas.

import { useState } from "react";
import type { EntradaEditarLancamento } from "@/application/editarLancamento";
import type { Resultado } from "@/application/resultado";
import type { Categoria, TipoLancamento } from "@/domain/categoria";
import { agruparPorData, type FiltroLancamentos, filtrarLancamentos, type Lancamento, SEM_FILTRO, type SituacaoLancamento, temFiltro, totaisDosLancamentos } from "@/domain/lancamento";
import type { Mesada } from "@/domain/mesada";
import { brlCentavos, centavosParaTexto, dataBR, hojeISO, rotuloDoDia } from "@/presentation/format";
import { Icone } from "@/presentation/Icone";
import { CampoMesada } from "./CampoMesada";
import { CampoSituacao } from "./CampoSituacao";
import { EtiquetaSituacao } from "./EtiquetaSituacao";
import { SITUACOES } from "./situacao";

type Props = {
  titulo: string;
  /** Deu erro ao carregar (a mensagem aparece no topo do Painel). */
  falhou: boolean;
  onNovo: () => void;
  /** Meses do período aberto (1, 6 ou 12), para mostrar o teto do período. */
  mesesNoPeriodo: number;
  lancamentos: Lancamento[] | null;
  categorias: Categoria[];
  mesadas: Mesada[];
  onEditar: (id: string, entrada: EntradaEditarLancamento) => Promise<Resultado>;
  onRemover: (id: string) => Promise<Resultado>;
  onPagar: (l: Lancamento) => Promise<Resultado>;
};

export function ListaLancamentos({ titulo, falhou, onNovo, mesesNoPeriodo, lancamentos, categorias, mesadas, onEditar, onRemover, onPagar }: Props) {
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [abertoId, setAbertoId] = useState<string | null>(null);
  const [filtro, setFiltro] = useState<FiltroLancamentos>(SEM_FILTRO);
  const filtrando = temFiltro(filtro);
  const visiveis = lancamentos ? filtrarLancamentos(lancamentos, filtro) : null;
  const nomeCategoria = (id: string | null) => categorias.find((c) => c.id === id)?.nome ?? "Sem categoria";
  const nomeMesada = (id: string | null) => mesadas.find((m) => m.id === id)?.pessoa ?? null;

  async function remover(l: Lancamento) {
    const tipo = l.tipo === "expense" ? "a despesa" : "a receita";
    const desc = l.descricao ? ` "${l.descricao}"` : "";
    if (!window.confirm(`Remover ${tipo}${desc} de ${brlCentavos(l.valor)} (${dataBR(l.data)})?`)) return;
    await onRemover(l.id);
  }

  return (
    <section className="lista" aria-label="Lançamentos">
      <h2>Lançamentos de {titulo}</h2>
      {lancamentos && lancamentos.length > 0 && (
        <FiltroDaLista filtro={filtro} onMudar={setFiltro} categorias={categorias} />
      )}
      {filtrando && visiveis && (
        <ResumoDoFiltro lista={visiveis} filtro={filtro} categorias={categorias} mesesNoPeriodo={mesesNoPeriodo} />
      )}
      {lancamentos === null && !falhou && (
        <div aria-busy="true" aria-label="Carregando os lançamentos">
          {[0, 1, 2].map((n) => <span key={n} className="esqueleto" style={{ height: 64, marginBottom: 8 }} />)}
        </div>
      )}
      {lancamentos === null && falhou && <div className="card vazio"><p>Não foi possível carregar os lançamentos.</p></div>}
      {lancamentos?.length === 0 && (
        <div className="card vazio">
          <p>Nenhuma receita ou despesa lançada neste período.</p>
          <button type="button" onClick={onNovo}>Novo lançamento</button>
        </div>
      )}
      {lancamentos && lancamentos.length > 0 && visiveis?.length === 0 && (
        <div className="card vazio">
          <p>Nenhum lançamento com esse filtro neste período.</p>
          <button type="button" className="ghost" onClick={() => setFiltro(SEM_FILTRO)}>Limpar filtro</button>
        </div>
      )}
      {visiveis && agruparPorData(visiveis).map((grupo) => (
        <div key={grupo.data} className="dia">
          <h3>{rotuloDoDia(grupo.data, hojeISO())}</h3>
          <ul>
            {grupo.itens.map((l) => (
              <li key={l.id}>
                {editandoId === l.id ? (
                  <EdicaoDoItem
                    lancamento={l}
                    categorias={categorias}
                    mesadas={mesadas}
                    onCancelar={() => setEditandoId(null)}
                    onSalvar={async (entrada) => {
                      const r = await onEditar(l.id, entrada);
                      if (r.ok) setEditandoId(null);
                      return r;
                    }}
                  />
                ) : (
                  <>
                    <button type="button" className="item" aria-expanded={abertoId === l.id} onClick={() => setAbertoId(abertoId === l.id ? null : l.id)}>
                      <span className={`circulo ${l.tipo === "income" ? "receita" : ""}`}>
                        <Icone nome={l.tipo === "income" ? "receita" : "despesa"} />
                      </span>
                      <span style={{ minWidth: 0 }}>
                        <span className="nome">{l.descricao ?? nomeCategoria(l.categoriaId)}</span>
                        <span className="sub">
                          {l.descricao ? nomeCategoria(l.categoriaId) : l.tipo === "income" ? "Receita" : "Despesa"}
                          {nomeMesada(l.mesadaId) && ` · mesada de ${nomeMesada(l.mesadaId)}`}
                          <EtiquetaSituacao lancamento={l} />
                        </span>
                      </span>
                      <span className={`num ${l.tipo === "income" ? "pos" : ""}`}>
                        {l.tipo === "income" ? "+ " : "− "}
                        {brlCentavos(l.valor)}
                      </span>
                      <Icone nome="seta" tamanho={16} />
                    </button>
                    {abertoId === l.id && (
                      <div className="item-acoes">
                        {l.tipo === "expense" && l.situacao !== "paid" && (
                          <button type="button" onClick={() => onPagar(l)} disabled={editandoId !== null}>Marcar como paga</button>
                        )}
                        <button type="button" className="ghost" onClick={() => setEditandoId(l.id)} disabled={editandoId !== null}>Editar</button>
                        <button type="button" className="ghost perigo" onClick={() => remover(l)} disabled={editandoId !== null}>Remover</button>
                      </div>
                    )}
                  </>
                )}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

type PropsEdicao = {
  lancamento: Lancamento;
  categorias: Categoria[];
  mesadas: Mesada[];
  onSalvar: (entrada: EntradaEditarLancamento) => Promise<Resultado>;
  onCancelar: () => void;
};

function EdicaoDoItem({ lancamento, categorias, mesadas, onSalvar, onCancelar }: PropsEdicao) {
  const [tipo, setTipo] = useState<TipoLancamento>(lancamento.tipo);
  const [valor, setValor] = useState(centavosParaTexto(lancamento.valor));
  const [dia, setDia] = useState(lancamento.data);
  const [catId, setCatId] = useState(lancamento.categoriaId ?? "");
  const [desc, setDesc] = useState(lancamento.descricao ?? "");
  const [mesadaId, setMesadaId] = useState(lancamento.mesadaId ?? "");
  const [situacao, setSituacao] = useState<SituacaoLancamento>(lancamento.situacao);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    const r = await onSalvar({ tipo, valor, data: dia, categoriaId: catId, mesadaId, descricao: desc, situacao });
    setSalvando(false);
    if (!r.ok) setErro(r.erro);
  }

  return (
    <div className="item-edicao">
        <form className="row" onSubmit={salvar}>
          <label>
            Tipo
            <select value={tipo} onChange={(e) => { setTipo(e.target.value as TipoLancamento); setCatId(""); }}>
              <option value="expense">Despesa</option>
              <option value="income">Receita</option>
            </select>
          </label>
          <label>
            Valor (R$)
            <input required inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} style={{ width: 110 }} />
          </label>
          <label>
            Data
            <input type="date" required value={dia} onChange={(e) => setDia(e.target.value)} />
          </label>
          <label>
            Categoria
            <select value={catId} onChange={(e) => setCatId(e.target.value)}>
              <option value="">Sem categoria</option>
              {categorias.filter((c) => c.tipo === tipo).map((c) => (
                <option key={c.id} value={c.id}>{c.nome}</option>
              ))}
            </select>
          </label>
          {tipo === "expense" && <CampoSituacao valor={situacao} onMudar={setSituacao} />}
          {tipo === "expense" && <CampoMesada mesadas={mesadas} valor={mesadaId} onMudar={setMesadaId} />}
          <label style={{ flex: 1, minWidth: 140 }}>
            Descrição
            <input value={desc} onChange={(e) => setDesc(e.target.value)} />
          </label>
          <button disabled={salvando}>{salvando ? "Salvando…" : "Salvar"}</button>
          <button type="button" className="ghost" onClick={onCancelar} disabled={salvando}>Cancelar</button>
        </form>
        {erro && <p className="error" style={{ margin: "8px 0 0" }}>{erro}</p>}
    </div>
  );
}

type PropsFiltro = { filtro: FiltroLancamentos; onMudar: (f: FiltroLancamentos) => void; categorias: Categoria[] };

function FiltroDaLista({ filtro, onMudar, categorias }: PropsFiltro) {
  const despesas = categorias.filter((c) => c.tipo === "expense");
  const receitas = categorias.filter((c) => c.tipo === "income");
  return (
    <details className="filtro-lista" open={temFiltro(filtro) || undefined}>
      <summary>Filtrar</summary>
      <div className="row">
      <label>
        Categoria
        <select value={filtro.categoria} onChange={(e) => onMudar({ ...filtro, categoria: e.target.value })}>
          <option value="todas">Todas</option>
          {despesas.length > 0 && (
            <optgroup label="Despesas">
              {despesas.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </optgroup>
          )}
          {receitas.length > 0 && (
            <optgroup label="Receitas">
              {receitas.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
            </optgroup>
          )}
          <option value="sem">Sem categoria</option>
        </select>
      </label>
      <label>
        Tipo
        <select value={filtro.tipo} onChange={(e) => onMudar({ ...filtro, tipo: e.target.value as FiltroLancamentos["tipo"] })}>
          <option value="todos">Todos</option>
          <option value="expense">Despesas</option>
          <option value="income">Receitas</option>
        </select>
      </label>
      <label>
        Situação
        <select value={filtro.situacao} onChange={(e) => onMudar({ ...filtro, situacao: e.target.value as FiltroLancamentos["situacao"] })}>
          <option value="todas">Todas</option>
          {SITUACOES.map((s) => <option key={s.valor} value={s.valor}>{s.rotulo}</option>)}
        </select>
      </label>
      {temFiltro(filtro) && (
        <button type="button" className="ghost" onClick={() => onMudar(SEM_FILTRO)}>Limpar filtro</button>
      )}
      </div>
    </details>
  );
}

type PropsResumo = { lista: Lancamento[]; filtro: FiltroLancamentos; categorias: Categoria[]; mesesNoPeriodo: number };

/** "Mercado: 8 lançamentos · R$ 1.240,50 · teto do período: R$ 1.500,00" */
function ResumoDoFiltro({ lista, filtro, categorias, mesesNoPeriodo }: PropsResumo) {
  const t = totaisDosLancamentos(lista);
  const categoria = categorias.find((c) => c.id === filtro.categoria);
  const nome = filtro.categoria === "todas" ? "Total filtrado" : filtro.categoria === "sem" ? "Sem categoria" : (categoria?.nome ?? "Categoria");
  const teto = categoria?.tetoMensal ? categoria.tetoMensal * mesesNoPeriodo : null;
  return (
    <p className="resumo-filtro">
      <strong>{nome}:</strong> {t.quantidade} {t.quantidade === 1 ? "lançamento" : "lançamentos"}
      {t.despesas > 0 && <> · despesas <strong>{brlCentavos(t.despesas)}</strong></>}
      {t.receitas > 0 && <> · receitas <strong className="pos">{brlCentavos(t.receitas)}</strong></>}
      {teto !== null && (
        <span className={t.despesas > teto ? "neg" : "muted"}>
          {" "}· teto do período: {brlCentavos(teto)}{t.despesas > teto ? " (passou)" : ""}
        </span>
      )}
    </p>
  );
}
