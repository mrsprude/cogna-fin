import { describe, expect, it } from "vitest";
import type { Lancamento } from "./lancamento";
import { type Mesada, ordenarMesadas, situacaoDaMesada } from "./mesada";

const mesada: Mesada = { id: "m1", pessoa: "Mellissa", valorMensal: 50000, ativa: true };
const gasto = (valor: number, mesadaId: string | null, tipo: "expense" | "income" = "expense"): Lancamento => ({
  id: `t${valor}`,
  tipo,
  valor,
  data: "2026-12-05",
  categoriaId: null,
  mesadaId,
  descricao: null,
  pagoPor: null,
  situacao: "paid",
});

describe("situacaoDaMesada", () => {
  it("soma só as despesas desta mesada", () => {
    const s = situacaoDaMesada(mesada, [gasto(12000, "m1"), gasto(8000, "m1"), gasto(99999, "m2"), gasto(5000, null), gasto(3000, "m1", "income")]);
    expect(s).toMatchObject({ gasto: 20000, saldo: 30000, fracao: 0.4, estourou: false });
    expect(s.gastos).toHaveLength(2);
  });
  it("estourou: saldo negativo", () => {
    expect(situacaoDaMesada(mesada, [gasto(60000, "m1")])).toMatchObject({ saldo: -10000, fracao: 1.2, estourou: true });
  });
  it("mesada zerada sem gastos fica em 0%", () => {
    expect(situacaoDaMesada({ ...mesada, valorMensal: 0 }, []).fracao).toBe(0);
  });
});

describe("ordenarMesadas", () => {
  it("ativas primeiro, depois por nome", () => {
    const lista: Mesada[] = [
      { ...mesada, id: "a", pessoa: "Zé", ativa: false },
      { ...mesada, id: "b", pessoa: "Mellissa" },
      { ...mesada, id: "c", pessoa: "Ana" },
    ];
    expect(ordenarMesadas(lista).map((m) => m.id)).toEqual(["c", "b", "a"]);
  });
});
