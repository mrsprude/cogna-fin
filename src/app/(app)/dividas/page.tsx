"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/infrastructure/supabase/client";
import { useHousehold } from "@/lib/useHousehold";
import { brl, dataBR, hojeISO } from "@/presentation/format";
import { centavosParaReais, paraCentavos } from "@/domain/dinheiro";

type Parcela = { id: string; number: number; due_date: string; amount: number; paid_at: string | null };
type Negociacao = {
  id: string;
  mode: "lump_sum" | "installments";
  total_amount: number;
  installments_count: number;
  negotiated_on: string;
  notes: string | null;
  debt_installments: Parcela[];
};
type Divida = {
  id: string;
  creditor: string;
  description: string | null;
  original_amount: number;
  status: "open" | "renegotiated" | "paid";
  debt_negotiations: Negociacao[];
};

const STATUS = { open: "em aberto", renegotiated: "renegociada", paid: "quitada" };

export default function DividasPage() {
  const { householdId } = useHousehold();
  const [dividas, setDividas] = useState<Divida[]>([]);
  const [error, setError] = useState<string | null>(null);

  // nova dívida
  const [credor, setCredor] = useState("");
  const [descricao, setDescricao] = useState("");
  const [valor, setValor] = useState("");

  // renegociação (uma dívida por vez)
  const [renegId, setRenegId] = useState<string | null>(null);
  const [modo, setModo] = useState<"lump_sum" | "installments">("installments");
  const [total, setTotal] = useState("");
  const [qtd, setQtd] = useState("6");
  const [primeira, setPrimeira] = useState(hojeISO());

  const carregar = useCallback(async () => {
    const { data, error } = await createClient()
      .from("debts")
      .select("*, debt_negotiations(*, debt_installments(*))")
      .order("created_at", { ascending: false });
    if (error) setError(error.message);
    setDividas((data as Divida[]) ?? []);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);

  async function adicionar(e: React.FormEvent) {
    e.preventDefault();
    if (!householdId) return;
    setError(null);
    const centavos = paraCentavos(valor);
    if (centavos === null) return setError("Valor original inválido. Use, por exemplo, 1.500,00.");
    const { error } = await createClient().from("debts").insert({
      household_id: householdId,
      creditor: credor.trim(),
      description: descricao || null,
      original_amount: centavosParaReais(centavos),
    });
    if (error) return setError(error.message);
    setCredor("");
    setDescricao("");
    setValor("");
    carregar();
  }

  function abrirReneg(d: Divida) {
    setRenegId(d.id);
    setTotal(String(d.original_amount));
    setModo("installments");
    setQtd("6");
    setPrimeira(hojeISO());
  }

  async function renegociar(e: React.FormEvent) {
    e.preventDefault();
    if (!renegId) return;
    setError(null);
    const centavos = paraCentavos(total);
    if (centavos === null) return setError("Valor final inválido. Use, por exemplo, 1.200,00.");
    const { error } = await createClient().rpc("renegotiate_debt", {
      p_debt_id: renegId,
      p_mode: modo,
      p_total: centavosParaReais(centavos),
      p_count: modo === "lump_sum" ? 1 : Number(qtd),
      p_first_due: primeira,
      p_notes: null,
    });
    if (error) return setError(error.message);
    setRenegId(null);
    carregar();
  }

  async function pagarParcela(divida: Divida, parcela: Parcela) {
    const supabase = createClient();
    const { error } = await supabase
      .from("debt_installments")
      .update({ paid_at: hojeISO() })
      .eq("id", parcela.id);
    if (error) return setError(error.message);

    const restantes = divida.debt_negotiations
      .flatMap((n) => n.debt_installments)
      .filter((p) => p.id !== parcela.id && !p.paid_at);
    if (restantes.length === 0) {
      await supabase.from("debts").update({ status: "paid" }).eq("id", divida.id);
    }
    carregar();
  }

  const emAberto = dividas
    .filter((d) => d.status !== "paid")
    .reduce((s, d) => {
      const parcelas = d.debt_negotiations.flatMap((n) => n.debt_installments);
      if (parcelas.length === 0) return s + Number(d.original_amount);
      return s + parcelas.filter((p) => !p.paid_at).reduce((a, p) => a + Number(p.amount), 0);
    }, 0);

  return (
    <>
      <h1>Dívidas</h1>
      {error && <p className="error">{error}</p>}

      <div className="card stat">
        <small>Ainda a pagar (considerando renegociações)</small>
        <strong>{brl(emAberto)}</strong>
      </div>

      <div className="card">
        <h2>Cadastrar dívida</h2>
        <form className="row" onSubmit={adicionar}>
          <label>
            Credor
            <input required value={credor} onChange={(e) => setCredor(e.target.value)} placeholder="ex.: Banco X" />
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

      {dividas.length === 0 && <p className="muted">Nenhuma dívida cadastrada.</p>}

      {dividas.map((d) => (
        <div className="card" key={d.id}>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <div>
              <strong>{d.creditor}</strong>{" "}
              <span className="badge">{STATUS[d.status]}</span>
              {d.description && <div className="muted">{d.description}</div>}
            </div>
            <div style={{ textAlign: "right" }}>
              <div className="muted" style={{ fontSize: ".8rem" }}>Valor original</div>
              <strong>{brl(d.original_amount)}</strong>
            </div>
          </div>

          {d.status === "open" && renegId !== d.id && (
            <p><button className="ghost" onClick={() => abrirReneg(d)}>Registrar renegociação</button></p>
          )}

          {renegId === d.id && (
            <form className="row" onSubmit={renegociar} style={{ marginTop: 12 }}>
              <label>
                Como foi
                <select value={modo} onChange={(e) => setModo(e.target.value as "lump_sum" | "installments")}>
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
              <button type="button" className="ghost" onClick={() => setRenegId(null)}>Cancelar</button>
            </form>
          )}

          {d.debt_negotiations.map((n) => (
            <div key={n.id} style={{ marginTop: 12 }}>
              <div className="muted" style={{ fontSize: ".85rem" }}>
                Renegociada em {dataBR(n.negotiated_on)} ·{" "}
                {n.mode === "lump_sum" ? "à vista" : `parcelada em ${n.installments_count}x`} · total {brl(n.total_amount)}
              </div>
              <table>
                <tbody>
                  {[...n.debt_installments]
                    .sort((a, b) => a.number - b.number)
                    .map((p) => (
                      <tr key={p.id}>
                        <td>{p.number}/{n.installments_count}</td>
                        <td>{dataBR(p.due_date)}</td>
                        <td className="num">{brl(p.amount)}</td>
                        <td className="num">
                          {p.paid_at ? (
                            <span className="badge">paga em {dataBR(p.paid_at)}</span>
                          ) : (
                            <button className="ghost" onClick={() => pagarParcela(d, p)}>Marcar como paga</button>
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      ))}

      <p className="muted" style={{ fontSize: ".85rem" }}>
        As parcelas aparecem automaticamente nas despesas do mês de vencimento, no Painel.
      </p>
    </>
  );
}
