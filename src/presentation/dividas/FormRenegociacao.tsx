"use client";

import { useState } from "react";
import type { EntradaRenegociarDivida } from "@/application/renegociarDivida";
import type { Resultado } from "@/application/resultado";
import { paraCentavos } from "@/domain/dinheiro";
import { type Divida, entradaValida, gerarParcelas, somarMeses } from "@/domain/divida";
import { brlCentavos, centavosParaTexto, hojeISO } from "@/presentation/format";

type Opcao = "lump_sum" | "installments" | "entrada";

type Props = {
  divida: Divida;
  onSalvar: (entrada: EntradaRenegociarDivida) => Promise<Resultado>;
  onCancelar: () => void;
};

/** "Entrada de R$ 300,00 + 6x de R$ 150,00", ou o que falta corrigir; null enquanto falta preencher. */
function resumoDaEntrada(total: string, entrada: string, qtd: string): string | null {
  const t = paraCentavos(total);
  const e = paraCentavos(entrada);
  const n = Number(qtd);
  if (t === null || e === null || !Number.isInteger(n) || n < 1 || n > 120) return null;
  if (!entradaValida(e, t)) return "A entrada precisa ser maior que zero e menor que o valor final acordado.";
  const parcelas = gerarParcelas("installments", t - e, n, hojeISO());
  const [primeira, ultima] = [parcelas[0].valor, parcelas[n - 1].valor];
  const sobra = primeira === ultima ? "" : ` (a última de ${brlCentavos(ultima)})`;
  return `Entrada de ${brlCentavos(e)} + ${n}x de ${brlCentavos(primeira)}${sobra}`;
}

export function FormRenegociacao({ divida, onSalvar, onCancelar }: Props) {
  const [opcao, setOpcao] = useState<Opcao>("installments");
  const [total, setTotal] = useState(centavosParaTexto(divida.valorOriginal));
  const [qtd, setQtd] = useState("6");
  const [primeira, setPrimeira] = useState(hojeISO());
  const [valorEntrada, setValorEntrada] = useState("");
  const [dataEntrada, setDataEntrada] = useState(hojeISO());
  const comEntrada = opcao === "entrada";
  const resumo = comEntrada ? resumoDaEntrada(total, valorEntrada, qtd) : null;

  // Com entrada hoje, o normal é a 1ª parcela vencer no mês que vem (só troca se a data ainda é a sugerida).
  function escolher(nova: Opcao) {
    const sugerida = (o: Opcao) => (o === "entrada" ? somarMeses(hojeISO(), 1) : hojeISO());
    if (primeira === sugerida(opcao)) setPrimeira(sugerida(nova));
    setOpcao(nova);
  }

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    const r = await onSalvar({
      dividaId: divida.id,
      modo: opcao === "lump_sum" ? "lump_sum" : "installments",
      total,
      quantidadeParcelas: opcao === "lump_sum" ? 1 : qtd,
      primeiroVencimento: primeira,
      observacoes: null,
      comEntrada,
      valorEntrada,
      dataEntrada,
    });
    if (r.ok) onCancelar();
  }

  return (
    <form className="row" onSubmit={enviar} style={{ marginTop: 12 }}>
      <label>
        Como foi
        <select value={opcao} onChange={(e) => escolher(e.target.value as Opcao)}>
          <option value="lump_sum">À vista</option>
          <option value="installments">Parcelado</option>
          <option value="entrada">Entrada + parcelas</option>
        </select>
      </label>
      <label>
        Valor final acordado (R$)
        <input required inputMode="decimal" value={total} onChange={(e) => setTotal(e.target.value)} style={{ width: 140 }} />
      </label>
      {comEntrada && (
        <>
          <label>
            Entrada (R$)
            <input required inputMode="decimal" value={valorEntrada} onChange={(e) => setValorEntrada(e.target.value)} style={{ width: 120 }} />
          </label>
          <label>
            Data da entrada
            <input type="date" required value={dataEntrada} onChange={(e) => setDataEntrada(e.target.value)} />
          </label>
        </>
      )}
      {opcao !== "lump_sum" && (
        <label>
          Parcelas
          <input type="number" required min={comEntrada ? 1 : 2} max={120} value={qtd} onChange={(e) => setQtd(e.target.value)} style={{ width: 80 }} />
        </label>
      )}
      <label>
        {opcao === "lump_sum" ? "Pagamento em" : "1º vencimento"}
        <input type="date" required value={primeira} onChange={(e) => setPrimeira(e.target.value)} />
      </label>
      <button>Salvar</button>
      <button type="button" className="ghost" onClick={onCancelar}>Cancelar</button>
      {resumo && <p className="muted" aria-live="polite" style={{ flexBasis: "100%", margin: 0 }}>{resumo}</p>}
    </form>
  );
}
