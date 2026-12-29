"use client";

// Registro rápido: vira uma despesa já paga, com a data de hoje.
// Receita, outra data ou gasto da mesada: botão + do Painel.

import { useRef, useState } from "react";
import type { EntradaCriarLancamento } from "@/application/criarLancamento";
import type { Resultado } from "@/application/resultado";
import type { Categoria } from "@/domain/categoria";
import { hojeISO } from "@/presentation/format";

type Props = {
  categorias: Categoria[];
  usuarioId: string | null;
  onLancar: (entrada: EntradaCriarLancamento) => Promise<Resultado>;
};

export function FormGastoRapido({ categorias, usuarioId, onLancar }: Props) {
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");
  const [categoriaId, setCategoriaId] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const primeiroCampo = useRef<HTMLInputElement>(null);

  async function registrar(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    const r = await onLancar({
      tipo: "expense", valor, data: hojeISO(), categoriaId, mesadaId: "", pagoPor: usuarioId, descricao, situacao: "paid",
    });
    setSalvando(false);
    if (!r.ok) return setErro(r.erro);
    setDescricao("");
    setValor("");
    setCategoriaId("");
    primeiroCampo.current?.focus(); // pronto para o próximo gasto
  }

  return (
    <form className="gasto-rapido" onSubmit={registrar}>
      <label className="largo">
        Com o quê
        <input ref={primeiroCampo} required value={descricao} onChange={(e) => setDescricao(e.target.value)} placeholder="ex.: Café" />
      </label>
      <label>
        Valor (R$)
        <input required inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="ex.: 8,50" />
      </label>
      <label>
        Categoria (opcional)
        <select value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)}>
          <option value="">Sem categoria</option>
          {categorias.filter((c) => c.tipo === "expense").map((c) => (
            <option key={c.id} value={c.id}>{c.nome}</option>
          ))}
        </select>
      </label>
      <button className="largo" disabled={salvando}>{salvando ? "Salvando…" : "Registrar gasto"}</button>
      {erro && <p className="error largo" role="alert">{erro}</p>}
    </form>
  );
}
