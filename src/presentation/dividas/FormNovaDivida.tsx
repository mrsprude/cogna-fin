"use client";

import { useState } from "react";
import type { EntradaCadastrarDivida } from "@/application/cadastrarDivida";
import type { Resultado } from "@/application/resultado";

type Props = { onCadastrar: (entrada: EntradaCadastrarDivida) => Promise<Resultado>; onPronto: () => void };

export function FormNovaDivida({ onCadastrar, onPronto }: Props) {
  const [credor, setCredor] = useState("");
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const r = await onCadastrar({ credor, descricao, valorOriginal: valor });
    if (r.ok) {
      setCredor("");
      setDescricao("");
      setValor("");
      onPronto();
    }
  }

  return (
    <div className="card">
      <h2>Cadastrar dívida</h2>
      <form className="row" onSubmit={enviar}>
        <label>
          Credor
          <input required autoFocus value={credor} onChange={(e) => setCredor(e.target.value)} placeholder="ex.: Banco X" />
        </label>
        <label style={{ flex: 1, minWidth: 140 }}>
          Descrição
          <input value={descricao} onChange={(e) => setDescricao(e.target.value)} />
        </label>
        <label>
          Valor original (R$)
          <input required inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} style={{ width: 130 }} />
        </label>
        <button>Adicionar</button>
      </form>
    </div>
  );
}
