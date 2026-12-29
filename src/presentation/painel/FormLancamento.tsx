"use client";

// Novo lançamento (receita ou despesa), aberto pelo botão + do Painel,
// e criação de categoria do mesmo tipo.

import { useState } from "react";
import type { EntradaCriarCategoria } from "@/application/criarCategoria";
import type { EntradaCriarLancamento } from "@/application/criarLancamento";
import type { Resultado } from "@/application/resultado";
import type { Categoria, TipoLancamento } from "@/domain/categoria";
import { situacaoSugerida } from "@/domain/contasAPagar";
import type { SituacaoLancamento } from "@/domain/lancamento";
import type { Mesada } from "@/domain/mesada";
import { hojeISO } from "@/presentation/format";
import { CampoMesada } from "./CampoMesada";
import { CampoSituacao } from "./CampoSituacao";

type Props = {
  categorias: Categoria[];
  mesadas: Mesada[];
  usuarioId: string | null;
  onLancar: (entrada: EntradaCriarLancamento) => Promise<Resultado>;
  onCriarCategoria: (entrada: EntradaCriarCategoria) => Promise<Resultado>;
};

export function FormLancamento({ categorias, mesadas, usuarioId, onLancar, onCriarCategoria }: Props) {
  const [tipo, setTipo] = useState<TipoLancamento>("expense");
  const [valor, setValor] = useState("");
  const [dia, setDia] = useState(hojeISO());
  const [catId, setCatId] = useState("");
  const [desc, setDesc] = useState("");
  const [mesadaId, setMesadaId] = useState("");
  const [novaCat, setNovaCat] = useState("");
  // null = a pessoa não escolheu: a situação acompanha a data.
  const [escolhida, setEscolhida] = useState<SituacaoLancamento | null>(null);
  const situacao = escolhida ?? situacaoSugerida(dia, hojeISO());

  async function lancar(e: React.FormEvent) {
    e.preventDefault();
    const r = await onLancar({ tipo, valor, data: dia, categoriaId: catId, mesadaId, pagoPor: usuarioId, descricao: desc, situacao });
    if (r.ok) {
      setValor("");
      setDesc("");
      setMesadaId("");
      setEscolhida(null);
    }
  }

  async function criarCategoria(e: React.FormEvent) {
    e.preventDefault();
    const r = await onCriarCategoria({ nome: novaCat, tipo });
    if (r.ok) setNovaCat("");
  }

  const catsDoTipo = categorias.filter((c) => c.tipo === tipo);

  return (
    <div className="card">
      <h2>Novo lançamento</h2>
      <form className="row" onSubmit={lancar}>
        <label>
          Tipo
          <select value={tipo} onChange={(e) => { setTipo(e.target.value as TipoLancamento); setCatId(""); }}>
            <option value="expense">Despesa</option>
            <option value="income">Receita</option>
          </select>
        </label>
        <label>
          Valor (R$)
          <input required autoFocus inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} style={{ width: 110 }} />
        </label>
        <label>
          Data
          <input type="date" required value={dia} onChange={(e) => setDia(e.target.value)} />
        </label>
        <label>
          Categoria
          <select value={catId} onChange={(e) => setCatId(e.target.value)}>
            <option value="">Sem categoria</option>
            {catsDoTipo.map((c) => (
              <option key={c.id} value={c.id}>{c.nome}</option>
            ))}
          </select>
        </label>
        {tipo === "expense" && <CampoSituacao valor={situacao} onMudar={setEscolhida} />}
        {tipo === "expense" && <CampoMesada mesadas={mesadas} valor={mesadaId} onMudar={setMesadaId} />}
        <label style={{ flex: 1, minWidth: 140 }}>
          Descrição
          <input value={desc} onChange={(e) => setDesc(e.target.value)} />
        </label>
        <button>Adicionar</button>
      </form>

      <form className="row" onSubmit={criarCategoria} style={{ marginTop: 12 }}>
        <label>
          Nova categoria de {tipo === "expense" ? "despesa" : "receita"}
          <input value={novaCat} onChange={(e) => setNovaCat(e.target.value)} placeholder="ex.: Mercado" />
        </label>
        <button className="ghost" type="submit">Criar categoria</button>
      </form>
    </div>
  );
}
