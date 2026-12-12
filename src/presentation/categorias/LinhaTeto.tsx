"use client";

// Uma categoria de despesa com o campo do teto mensal.

import { useState } from "react";
import type { Resultado } from "@/application/resultado";
import type { Categoria } from "@/domain/categoria";
import { brlCentavos, centavosParaTexto } from "@/presentation/format";

type Props = {
  categoria: Categoria;
  gastoNoMes: number | null; // centavos; null enquanto carrega
  onSalvar: (categoria: Categoria, teto: string) => Promise<Resultado>;
};

export function LinhaTeto({ categoria, gastoNoMes, onSalvar }: Props) {
  const [teto, setTeto] = useState(categoria.tetoMensal === null ? "" : centavosParaTexto(categoria.tetoMensal));
  const [aviso, setAviso] = useState<string | null>(null);

  async function salvar(valor: string, mensagem: string) {
    setAviso(null);
    const r = await onSalvar(categoria, valor);
    if (r.ok) {
      setTeto(valor);
      setAviso(mensagem);
    }
  }

  return (
    <tr>
      <td>
        {categoria.nome}
        <div className="muted" style={{ fontSize: ".8rem" }}>
          {categoria.tetoMensal === null ? "sem teto" : `teto atual: ${brlCentavos(categoria.tetoMensal)} por mês`}
          {gastoNoMes !== null && ` · gasto neste mês: ${brlCentavos(gastoNoMes)}`}
        </div>
        {categoria.tetoMensal !== null && categoria.tetoMensal > 0 && gastoNoMes !== null && (
          <div className={`bar ${gastoNoMes > categoria.tetoMensal ? "over" : ""}`} style={{ marginTop: 4, maxWidth: 260 }}>
            <span style={{ width: `${Math.min(100, (gastoNoMes / categoria.tetoMensal) * 100)}%` }} />
          </div>
        )}
      </td>
      <td className="num">
        <form
          className="row"
          style={{ justifyContent: "flex-end" }}
          onSubmit={(e) => {
            e.preventDefault();
            salvar(teto, "Teto salvo.");
          }}
        >
          <input
            inputMode="decimal"
            value={teto}
            onChange={(e) => setTeto(e.target.value)}
            placeholder="ex.: 800,00"
            aria-label={`Teto mensal de ${categoria.nome} (R$)`}
            style={{ width: 120 }}
          />
          <button>Salvar</button>
          {categoria.tetoMensal !== null && (
            <button type="button" className="ghost" onClick={() => salvar("", "Teto removido.")}>
              Remover teto
            </button>
          )}
        </form>
        {aviso && <small className="pos">{aviso}</small>}
      </td>
    </tr>
  );
}
