"use client";

import { useState } from "react";
import type { EntradaRenegociarDivida } from "@/application/renegociarDivida";
import type { Resultado } from "@/application/resultado";
import type { Divida, ModoRenegociacao } from "@/domain/divida";
import { centavosParaTexto, hojeISO } from "@/presentation/format";

type Props = {
  divida: Divida;
  onSalvar: (entrada: EntradaRenegociarDivida) => Promise<Resultado>;
  onCancelar: () => void;
};

export function FormRenegociacao({ divida, onSalvar, onCancelar }: Props) {
  const [modo, setModo] = useState<ModoRenegociacao>("installments");
  const [total, setTotal] = useState(centavosParaTexto(divida.valorOriginal));
  const [qtd, setQtd] = useState("6");
  const [primeira, setPrimeira] = useState(hojeISO());

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const r = await onSalvar({
      dividaId: divida.id,
      modo,
      total,
      quantidadeParcelas: modo === "lump_sum" ? 1 : qtd,
      primeiroVencimento: primeira,
      observacoes: null,
    });
    if (r.ok) onCancelar();
  }

  return (
    <form className="row" onSubmit={enviar} style={{ marginTop: 12 }}>
      <label>
        Como foi
        <select value={modo} onChange={(e) => setModo(e.target.value as ModoRenegociacao)}>
          <option value="lump_sum">À vista</option>
          <option value="installments">Parcelado</option>
        </select>
      </label>
      <label>
        Valor final acordado (R$)
        <input required inputMode="decimal" value={total} onChange={(e) => setTotal(e.target.value)} style={{ width: 140 }} />
      </label>
      {modo === "installments" && (
        <label>
          Parcelas
          <input type="number" min={2} max={120} value={qtd} onChange={(e) => setQtd(e.target.value)} style={{ width: 80 }} />
        </label>
      )}
      <label>
        {modo === "lump_sum" ? "Pagamento em" : "1º vencimento"}
        <input type="date" required value={primeira} onChange={(e) => setPrimeira(e.target.value)} />
      </label>
      <button>Salvar</button>
      <button type="button" className="ghost" onClick={onCancelar}>Cancelar</button>
    </form>
  );
}
