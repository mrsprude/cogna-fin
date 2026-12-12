import { describe, expect, it } from "vitest";
import { fracaoGasta, usoDosTetos } from "./resumo";

describe("usoDosTetos", () => {
  it("soma só as categorias com teto", () => {
    expect(
      usoDosTetos([
        { nome: "Mercado", total: 90000, teto: 100000 },
        { nome: "Lazer", total: 30000, teto: 20000 },
        { nome: "Farmácia", total: 5000, teto: null },
      ])
    ).toEqual({ gasto: 120000, teto: 120000 });
  });
  it("sem tetos: tudo zero", () => {
    expect(usoDosTetos([{ nome: "A", total: 100, teto: null }])).toEqual({ gasto: 0, teto: 0 });
  });
});

describe("fracaoGasta", () => {
  it("despesas divididas pelas receitas", () => {
    expect(fracaoGasta(200000, 150000)).toBe(0.75);
    expect(fracaoGasta(100000, 120000)).toBe(1.2);
  });
  it("sem receitas: 0 se não gastou, acima de 100% se gastou", () => {
    expect(fracaoGasta(0, 0)).toBe(0);
    expect(fracaoGasta(0, 500)).toBeGreaterThan(1);
  });
});
