"use client";

// Formulário de mesada: criar (vazio) ou editar (preenchido).

import { useState } from "react";
import type { Resultado } from "@/application/resultado";
import type { EntradaMesada } from "@/application/salvarMesada";
import type { Mesada } from "@/domain/mesada";
import { centavosParaTexto } from "@/presentation/format";

type Props = {
  inicial?: Mesada;
  rotuloBotao: string;
  onSalvar: (e: EntradaMesada) => Promise<Resultado>;
  onCancelar?: () => void;
};

export function FormMesada({ inicial, rotuloBotao, onSalvar, onCancelar }: Props) {
  const [pessoa, setPessoa] = useState(inicial?.pessoa ?? "");
  const [valor, setValor] = useState(inicial ? centavosParaTexto(inicial.valorMensal) : "");
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  async function salvar(e: React.FormEvent) {
    e.preventDefault();
    setSalvando(true);
    setErro(null);
    const r = await onSalvar({ pessoa, valorMensal: valor });
    setSalvando(false);
    if (!r.ok) setErro(r.erro);
    else if (!inicial) {
      setPessoa("");
      setValor("");
    }
  }

  return (
    <form onSubmit={salvar}>
      <div className="row">
        <label style={{ flex: 1, minWidth: 160 }}>
          De quem é
          <input required value={pessoa} onChange={(e) => setPessoa(e.target.value)} placeholder="ex.: Mellissa" />
        </label>
        <label>
          Valor por mês (R$)
          <input required inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} placeholder="ex.: 500,00" style={{ width: 130 }} />
        </label>
        <button disabled={salvando}>{salvando ? "Salvando…" : rotuloBotao}</button>
        {onCancelar && (
          <button type="button" className="ghost" onClick={onCancelar} disabled={salvando}>Cancelar</button>
        )}
      </div>
      {erro && <p className="error" style={{ margin: "8px 0 0" }}>{erro}</p>}
    </form>
  );
}
