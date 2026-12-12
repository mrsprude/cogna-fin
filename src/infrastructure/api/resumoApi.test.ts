import { describe, expect, it } from "vitest";
import { passouDoTeto, percentualDoTeto } from "@/domain/resumo";
import { resumoDaApi } from "./resumoApi";

describe("resumo da API Python", () => {
  const r = resumoDaApi({
    income: 5000.1,
    expense: 1234.56,
    balance: 3765.54,
    debt_installments: 333.34,
    by_month: [{ month: "2026-03-01", label: "Mar", income: 5000.1, expense: 1234.56, balance: 3765.54 }],
    by_category: [
      { name: "Mercado", total: 900.01, budget: 900 },
      { name: "Sem categoria", total: 1, budget: null },
    ],
  });

  it("reais viram centavos", () => {
    expect([r.receitas, r.despesas, r.saldo, r.parcelasDividas]).toEqual([500010, 123456, 376554, 33334]);
    expect(r.porCategoria[0]).toEqual({ nome: "Mercado", total: 90001, teto: 90000 });
    expect(r.porCategoria[1].teto).toBeNull();
  });

  it("barra do teto", () => {
    expect(passouDoTeto(r.porCategoria[0])).toBe(true);
    expect(percentualDoTeto(r.porCategoria[0])).toBe(100);
    expect(percentualDoTeto({ nome: "x", total: 250, teto: 1000 })).toBe(25);
    expect(passouDoTeto(r.porCategoria[1])).toBe(false);
  });
});
