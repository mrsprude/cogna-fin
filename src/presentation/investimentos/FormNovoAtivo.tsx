"use client";

import { useState } from "react";
import type { EntradaCadastrarAtivo } from "@/application/cadastrarAtivo";
import type { Resultado } from "@/application/resultado";
import { NOMES_TIPO_ATIVO, type TipoAtivo } from "@/domain/investimento";

type Props = { onCadastrar: (entrada: EntradaCadastrarAtivo) => Promise<Resultado>; onPronto: () => void };

export function FormNovoAtivo({ onCadastrar, onPronto }: Props) {
  const [nome, setNome] = useState("");
  const [tipo, setTipo] = useState<TipoAtivo>("fixed_income");
  const [instituicao, setInstituicao] = useState("");

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const r = await onCadastrar({ nome, tipo, instituicao });
    if (r.ok) {
      setNome("");
      setInstituicao("");
      onPronto();
    }
  }

  return (
    <div className="card">
      <h2>Novo investimento</h2>
      <form className="row" onSubmit={enviar}>
        <label style={{ flex: 1, minWidth: 160 }}>
          Nome
          <input required autoFocus value={nome} onChange={(e) => setNome(e.target.value)} placeholder="ex.: Tesouro Selic 2029" />
        </label>
        <label>
          Tipo
          <select value={tipo} onChange={(e) => setTipo(e.target.value as TipoAtivo)}>
            {Object.entries(NOMES_TIPO_ATIVO).map(([valor, nomeTipo]) => (
              <option key={valor} value={valor}>{nomeTipo}</option>
            ))}
          </select>
        </label>
        <label>
          Instituição
          <input value={instituicao} onChange={(e) => setInstituicao(e.target.value)} placeholder="ex.: Banco X" />
        </label>
        <button>Adicionar</button>
      </form>
    </div>
  );
}
