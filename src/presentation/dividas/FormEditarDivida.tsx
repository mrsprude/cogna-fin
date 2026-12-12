"use client";

// Corrigir credor, descrição e valor original de uma dívida (dentro do card).

import { useState } from "react";
import type { EntradaEditarDivida } from "@/application/editarDivida";
import type { Resultado } from "@/application/resultado";
import type { Divida } from "@/domain/divida";
import { centavosParaTexto } from "@/presentation/format";

type Props = { divida: Divida; onSalvar: (e: EntradaEditarDivida) => Promise<Resultado>; onCancelar: () => void };

export function FormEditarDivida({ divida, onSalvar, onCancelar }: Props) {
  const [credor, setCredor] = useState(divida.credor);
  const [descricao, setDescricao] = useState(divida.descricao ?? "");
  const [valor, setValor] = useState(centavosParaTexto(divida.valorOriginal));
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    const r = await onSalvar({ credor, descricao, valorOriginal: valor });
    setSalvando(false);
    if (!r.ok) setErro(r.erro);
  }

  return (
    <form onSubmit={salvar}>
      <div className="row">
        <label>
          Credor
          <input required value={credor} onChange={(e) => setCredor(e.target.value)} />
        </label>
        <label style={{ flex: 1, minWidth: 140 }}>
          Descrição
          <input value={descricao} onChange={(e) => setDescricao(e.target.value)} />
        </label>
        <label>
          Valor original (R$)
          <input required inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} style={{ width: 130 }} />
        </label>
        <button disabled={salvando}>{salvando ? "Salvando…" : "Salvar"}</button>
        <button type="button" className="ghost" onClick={onCancelar} disabled={salvando}>Cancelar</button>
      </div>
      {divida.negociacoes.length > 0 && (
        <p className="muted" style={{ fontSize: ".85rem", margin: "6px 0 0" }}>
          Mudar o valor original não muda as parcelas. Para refazer as parcelas, use &quot;Desfazer renegociação&quot;.
        </p>
      )}
      {erro && <p className="error" style={{ margin: "8px 0 0" }}>{erro}</p>}
    </form>
  );
}
