import { describe, expect, it } from "vitest";
import {
  categoriaDoBanco,
  dividaDoBanco,
  edicaoParaBanco,
  lancamentoDoBanco,
  lancamentoParaBanco,
  mesadaDoBanco,
  metaDoBanco,
  novaMetaParaBanco,
} from "./mapeamento";

describe("mapeamento banco <-> domínio", () => {
  it("dívida com negociação: reais viram centavos e parcelas ficam em ordem", () => {
    const d = dividaDoBanco({
      id: "d1",
      creditor: "Banco X",
      description: null,
      original_amount: "1500.55",
      status: "renegotiated",
      debt_negotiations: [
        {
          id: "n1",
          mode: "installments",
          total_amount: 100,
          installments_count: 2,
          negotiated_on: "2026-01-01",
          notes: null,
          debt_installments: [
            { id: "p2", number: 2, due_date: "2026-02-10", amount: 50, paid_at: null },
            { id: "p1", number: 1, due_date: "2026-01-10", amount: "50.00", paid_at: "2026-01-09" },
          ],
        },
      ],
    });
    expect(d.valorOriginal).toBe(150055);
    expect(d.negociacoes[0].total).toBe(10000);
    expect(d.negociacoes[0].parcelas.map((p) => [p.numero, p.valor])).toEqual([
      [1, 5000],
      [2, 5000],
    ]);
  });

  it("dívida sem negociação (lista vazia ou null)", () => {
    const base = { id: "d", creditor: "c", description: "x", original_amount: 10, status: "open" as const };
    expect(dividaDoBanco({ ...base, debt_negotiations: null }).negociacoes).toEqual([]);
    expect(dividaDoBanco({ ...base, debt_negotiations: [] }).negociacoes).toEqual([]);
  });

  it("categoria com e sem teto", () => {
    expect(categoriaDoBanco({ id: "c", name: "Mercado", kind: "expense", monthly_budget: 800.5 }).tetoMensal).toBe(80050);
    expect(categoriaDoBanco({ id: "c", name: "Salário", kind: "income", monthly_budget: null }).tetoMensal).toBeNull();
  });

  it("lançamento lido do banco: valor em texto vira centavos", () => {
    expect(
      lancamentoDoBanco({
        id: "t1",
        type: "expense",
        amount: "89.90",
        occurred_on: "2026-12-05",
        category_id: "c1",
        allowance_id: "m1",
        description: null,
        paid_by: "u1",
        payment_status: "scheduled",
      })
    ).toEqual({
      id: "t1",
      tipo: "expense",
      valor: 8990,
      data: "2026-12-05",
      categoriaId: "c1",
      mesadaId: "m1",
      descricao: null,
      pagoPor: "u1",
      situacao: "scheduled",
    });
  });

  it("edição: só os campos editáveis, sem espaço nem quem pagou", () => {
    expect(edicaoParaBanco({ tipo: "income", valor: 500000, data: "2026-12-01", categoriaId: null, mesadaId: null, descricao: "Salário", situacao: "paid" })).toEqual({
      type: "income",
      amount: 5000,
      occurred_on: "2026-12-01",
      category_id: null,
      allowance_id: null,
      description: "Salário",
      payment_status: "paid",
    });
  });

  it("lançamento: centavos viram reais e campos vão em snake_case", () => {
    expect(
      lancamentoParaBanco("h1", {
        tipo: "expense",
        valor: 123456,
        data: "2026-03-01",
        categoriaId: null,
        mesadaId: null,
        pagoPor: "u1",
        descricao: "Feira",
        situacao: "pending",
      })
    ).toEqual({
      household_id: "h1",
      type: "expense",
      amount: 1234.56,
      occurred_on: "2026-03-01",
      category_id: null,
      allowance_id: null,
      paid_by: "u1",
      description: "Feira",
      payment_status: "pending",
    });
  });
});

describe("investimentos", () => {
  it("ativo com movimentos: reais viram centavos", async () => {
    const { ativoDoBanco } = await import("./mapeamento");
    const a = ativoDoBanco({
      id: "i1",
      name: "Tesouro Selic",
      asset_type: "fixed_income",
      institution: null,
      investment_entries: [{ id: "e1", entry_date: "2026-01-05", kind: "deposit", amount: "1000.10" }],
    });
    expect(a).toEqual({
      id: "i1",
      nome: "Tesouro Selic",
      tipo: "fixed_income",
      instituicao: null,
      movimentos: [{ id: "e1", data: "2026-01-05", tipo: "deposit", valor: 100010 }],
    });
    const semMovimentos = ativoDoBanco({ id: "i2", name: "FII X", asset_type: "fii", institution: "B", investment_entries: null });
    expect(semMovimentos.movimentos).toEqual([]);
  });
});

describe("metas", () => {
  it("lida do banco: valores viram centavos, alvo pode faltar", () => {
    const linha = {
      id: "g1",
      year: 2026,
      title: "Reserva",
      kind: "savings" as const,
      target_amount: "10000.00",
      current_amount: 2500.5,
      due_date: "2026-12-31",
      status: "active" as const,
      notes: null,
    };
    expect(metaDoBanco(linha)).toEqual({
      id: "g1",
      ano: 2026,
      titulo: "Reserva",
      tipo: "savings",
      valorAlvo: 1000000,
      valorAtual: 250050,
      prazo: "2026-12-31",
      status: "active",
      observacoes: null,
    });
    expect(metaDoBanco({ ...linha, target_amount: null }).valorAlvo).toBeNull();
  });

  it("nova meta vai em reais e snake_case, sem valor atual nem status", () => {
    expect(
      novaMetaParaBanco("h1", { ano: 2026, titulo: "Viagem", tipo: "other", valorAlvo: 500000, prazo: null, observacoes: "julho" })
    ).toEqual({ household_id: "h1", year: 2026, title: "Viagem", kind: "other", target_amount: 5000, due_date: null, notes: "julho" });
  });
});

describe("mesadas", () => {
  it("lida do banco: valor em texto vira centavos", () => {
    expect(mesadaDoBanco({ id: "a1", person_name: "Mellissa", monthly_amount: "500.00", active: true })).toEqual({
      id: "a1",
      pessoa: "Mellissa",
      valorMensal: 50000,
      ativa: true,
    });
  });
});
