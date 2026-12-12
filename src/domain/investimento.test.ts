import { describe, expect, it } from "vitest";
import { type Ativo, type Movimento, posicao, totalCarteira } from "./investimento";

let n = 0;
const mov = (data: string, tipo: Movimento["tipo"], valor: number): Movimento => ({ id: `m${++n}`, data, tipo, valor });
const ativo = (movimentos: Movimento[]): Ativo => ({ id: "a", nome: "CDB", tipo: "fixed_income", instituicao: null, movimentos });

describe("posicao", () => {
  it("sem movimentos: tudo zero e sem rendimento", () => {
    expect(posicao(ativo([]))).toEqual({ investido: 0, ultimoSaldo: null, valorAtual: 0, rendimento: null });
  });

  it("sem saldo informado: valor atual = aportes − resgates", () => {
    const p = posicao(ativo([mov("2026-01-05", "deposit", 100000), mov("2026-02-05", "withdrawal", 30000)]));
    expect(p).toEqual({ investido: 70000, ultimoSaldo: null, valorAtual: 70000, rendimento: null });
  });

  it("com saldo: rendimento = saldo − investido até a data do saldo", () => {
    const p = posicao(ativo([mov("2026-01-05", "deposit", 100000), mov("2026-06-30", "balance", 105000)]));
    expect(p.rendimento).toBe(5000);
    expect(p.valorAtual).toBe(105000);
    expect(p.ultimoSaldo).toEqual({ valor: 105000, data: "2026-06-30" });
  });

  it("aporte depois do saldo soma no valor atual sem mudar o rendimento", () => {
    const p = posicao(
      ativo([mov("2026-07-10", "deposit", 20000), mov("2026-01-05", "deposit", 100000), mov("2026-06-30", "balance", 105000)])
    );
    expect(p.investido).toBe(120000);
    expect(p.rendimento).toBe(5000);
    expect(p.valorAtual).toBe(125000);
  });

  it("usa o saldo mais recente, mesmo fora de ordem", () => {
    const p = posicao(
      ativo([mov("2026-06-30", "balance", 105000), mov("2026-01-05", "deposit", 100000), mov("2026-03-31", "balance", 102000)])
    );
    expect(p.ultimoSaldo?.data).toBe("2026-06-30");
  });

  it("aporte no mesmo dia do saldo já está dentro do saldo", () => {
    const p = posicao(ativo([mov("2026-01-05", "deposit", 100000), mov("2026-01-05", "balance", 100000)]));
    expect(p.rendimento).toBe(0);
    expect(p.valorAtual).toBe(100000);
  });

  it("rendimento negativo (perda)", () => {
    expect(posicao(ativo([mov("2026-01-05", "deposit", 100000), mov("2026-02-01", "balance", 90000)])).rendimento).toBe(-10000);
  });
});

describe("totalCarteira", () => {
  it("soma valor atual e investido de todos os ativos", () => {
    const a1 = ativo([mov("2026-01-05", "deposit", 100000), mov("2026-06-30", "balance", 110000)]);
    const a2 = ativo([mov("2026-02-01", "deposit", 50000)]);
    expect(totalCarteira([a1, a2])).toEqual({ valorAtual: 160000, investido: 150000 });
  });
});
