import { describe, expect, it } from "vitest";
import { fatias, porcento } from "./fatias";

describe("fatias", () => {
  it("calcula fração e início, da maior para a menor", () => {
    const f = fatias([
      { nome: "Lazer", valor: 2500 },
      { nome: "Mercado", valor: 7500 },
    ]);
    expect(f.map((x) => x.nome)).toEqual(["Mercado", "Lazer"]);
    expect(f[0]).toMatchObject({ fracao: 0.75, inicio: 0, cor: 1 });
    expect(f[1]).toMatchObject({ fracao: 0.25, inicio: 0.75, cor: 2 });
  });

  it("ignora valores zerados ou negativos e devolve vazio sem total", () => {
    expect(fatias([{ nome: "A", valor: 0 }, { nome: "B", valor: -10 }])).toEqual([]);
    expect(fatias([{ nome: "A", valor: 0 }, { nome: "B", valor: 10 }])).toHaveLength(1);
  });

  it("junta o que passa de 6 itens em Outros, em cinza", () => {
    const itens = [70, 60, 50, 40, 30, 20, 10].map((v, i) => ({ nome: `C${i}`, valor: v }));
    const f = fatias(itens);
    expect(f).toHaveLength(6);
    expect(f[5]).toMatchObject({ nome: "Outros", valor: 30, cor: 0 });
    expect(f.reduce((s, x) => s + x.fracao, 0)).toBeCloseTo(1);
  });

  it("mantém a cor fixa quando o item informa", () => {
    const f = fatias([{ nome: "FII", valor: 10, cor: 3 }, { nome: "Ações", valor: 90, cor: 2 }]);
    expect(f.map((x) => x.cor)).toEqual([2, 3]);
  });
});

describe("porcento", () => {
  it("arredonda e mostra <1% para fatias muito pequenas", () => {
    expect(porcento(0.374)).toBe("37%");
    expect(porcento(0.004)).toBe("<1%");
    expect(porcento(0)).toBe("0%");
  });
});
