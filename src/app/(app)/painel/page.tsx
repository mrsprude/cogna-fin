"use client";

import { useCallback, useEffect, useState } from "react";
import { createClient } from "@/infrastructure/supabase/client";
import { useHousehold } from "@/lib/useHousehold";
import { brl, hojeISO, MESES } from "@/presentation/format";
import { centavosParaReais, paraCentavos } from "@/domain/dinheiro";

type Period = "month" | "semester" | "year";
type Summary = {
  income: number;
  expense: number;
  balance: number;
  debt_installments: number;
  by_month: { month: string; label: string; income: number; expense: number; balance: number }[];
  by_category: { name: string; total: number; budget: number | null }[];
};
type Categoria = { id: string; name: string; kind: "expense" | "income" };

export default function PainelPage() {
  const hoje = new Date();
  const { householdId, userId } = useHousehold();
  const [period, setPeriod] = useState<Period>("month");
  const [year, setYear] = useState(hoje.getFullYear());
  const [month, setMonth] = useState(hoje.getMonth() + 1);
  const [semester, setSemester] = useState(hoje.getMonth() < 6 ? 1 : 2);
  const [data, setData] = useState<Summary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  const carregar = useCallback(async () => {
    setError(null);
    const supabase = createClient();
    const { data: sess } = await supabase.auth.getSession();
    const token = sess.session?.access_token;
    if (!token) return;
    const qs = new URLSearchParams({ period, year: String(year), month: String(month), semester: String(semester) });
    const res = await fetch(`/api/summary?${qs}`, { headers: { Authorization: `Bearer ${token}` } });
    const json = await res.json();
    if (!res.ok) setError(json.error ?? "Erro ao carregar o resumo");
    else setData(json);
  }, [period, year, month, semester]);

  const carregarCategorias = useCallback(async () => {
    const { data } = await createClient().from("categories").select("id, name, kind").order("name");
    setCategorias((data as Categoria[]) ?? []);
  }, []);

  useEffect(() => {
    carregar();
  }, [carregar]);
  useEffect(() => {
    carregarCategorias();
  }, [carregarCategorias]);

  // ---- novo lançamento ----
  const [tipo, setTipo] = useState<"expense" | "income">("expense");
  const [valor, setValor] = useState("");
  const [dia, setDia] = useState(hojeISO());
  const [catId, setCatId] = useState("");
  const [desc, setDesc] = useState("");
  const [novaCat, setNovaCat] = useState("");

  async function lancar(e: React.FormEvent) {
    e.preventDefault();
    if (!householdId) return;
    const centavos = paraCentavos(valor);
    if (centavos === null || centavos <= 0) return setError("Valor inválido. Use, por exemplo, 12,34.");
    const { error } = await createClient().from("transactions").insert({
      household_id: householdId,
      type: tipo,
      amount: centavosParaReais(centavos),
      occurred_on: dia,
      category_id: catId || null,
      paid_by: userId,
      description: desc || null,
    });
    if (error) return setError(error.message);
    setValor("");
    setDesc("");
    carregar();
  }

  async function criarCategoria(e: React.FormEvent) {
    e.preventDefault();
    if (!householdId || !novaCat.trim()) return;
    const { error } = await createClient()
      .from("categories")
      .insert({ household_id: householdId, name: novaCat.trim(), kind: tipo });
    if (error) return setError(error.message);
    setNovaCat("");
    carregarCategorias();
  }

  const catsDoTipo = categorias.filter((c) => c.kind === tipo);

  return (
    <>
      <h1>Painel</h1>

      <div className="card row">
        <label>
          Visão
          <select value={period} onChange={(e) => setPeriod(e.target.value as Period)}>
            <option value="month">Mensal</option>
            <option value="semester">Semestral</option>
            <option value="year">Anual</option>
          </select>
        </label>
        <label>
          Ano
          <input type="number" value={year} onChange={(e) => setYear(Number(e.target.value))} style={{ width: 90 }} />
        </label>
        {period === "month" && (
          <label>
            Mês
            <select value={month} onChange={(e) => setMonth(Number(e.target.value))}>
              {MESES.map((m, i) => (
                <option key={m} value={i + 1}>{m}</option>
              ))}
            </select>
          </label>
        )}
        {period === "semester" && (
          <label>
            Semestre
            <select value={semester} onChange={(e) => setSemester(Number(e.target.value))}>
              <option value={1}>1º (jan–jun)</option>
              <option value={2}>2º (jul–dez)</option>
            </select>
          </label>
        )}
      </div>

      {error && <p className="error">{error}</p>}

      {data && (
        <>
          <div className="grid" style={{ marginBottom: 16 }}>
            <div className="card stat"><small>Receitas</small><strong className="pos">{brl(data.income)}</strong></div>
            <div className="card stat"><small>Despesas</small><strong>{brl(data.expense)}</strong></div>
            <div className="card stat">
              <small>Saldo</small>
              <strong className={data.balance >= 0 ? "pos" : "neg"}>{brl(data.balance)}</strong>
            </div>
            <div className="card stat"><small>Parcelas de dívidas</small><strong>{brl(data.debt_installments)}</strong></div>
          </div>

          {data.by_month.length > 1 && (
            <div className="card">
              <h2>Mês a mês</h2>
              <table>
                <thead>
                  <tr><th>Mês</th><th className="num">Receitas</th><th className="num">Despesas</th><th className="num">Saldo</th></tr>
                </thead>
                <tbody>
                  {data.by_month.map((m) => (
                    <tr key={m.month}>
                      <td>{m.label}</td>
                      <td className="num">{brl(m.income)}</td>
                      <td className="num">{brl(m.expense)}</td>
                      <td className={`num ${m.balance >= 0 ? "pos" : "neg"}`}>{brl(m.balance)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="card">
            <h2>Gastos por categoria</h2>
            {data.by_category.length === 0 && <p className="muted">Nenhum gasto neste período.</p>}
            {data.by_category.map((c) => {
              const pct = c.budget ? Math.min(100, (c.total / c.budget) * 100) : 0;
              return (
                <div key={c.name} style={{ marginBottom: 12 }}>
                  <div className="row" style={{ justifyContent: "space-between" }}>
                    <span>{c.name}</span>
                    <span>
                      {brl(c.total)}
                      {c.budget ? <span className="muted"> / {brl(c.budget)}</span> : null}
                    </span>
                  </div>
                  {c.budget ? (
                    <div className={`bar ${c.total > c.budget ? "over" : ""}`}><span style={{ width: `${pct}%` }} /></div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </>
      )}

      <div className="card">
        <h2>Novo lançamento</h2>
        <form className="row" onSubmit={lancar}>
          <label>
            Tipo
            <select value={tipo} onChange={(e) => { setTipo(e.target.value as "expense" | "income"); setCatId(""); }}>
              <option value="expense">Despesa</option>
              <option value="income">Receita</option>
            </select>
          </label>
          <label>
            Valor (R$)
            <input required inputMode="decimal" value={valor} onChange={(e) => setValor(e.target.value)} style={{ width: 110 }} />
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
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </label>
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
    </>
  );
}
