import { describe, expect, it } from "vitest";
import { usoDosTetos } from "./resumo";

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
