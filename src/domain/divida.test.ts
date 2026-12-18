import { describe, expect, it } from "vitest";
import {
  type Divida,
  ehEntrada,
  entradaValida,
  gerarParcelas,
  progressoDasDividas,
  quitaAoPagar,
  saldoEmAberto,
  somarMeses,
  totalEmAberto,
  parcelasPagas,
  podeDesfazerRenegociacao,
  statusAoDesmarcar,
  totalPago,
} from "./divida";

describe("gerarParcelas (mesma regra do renegotiate_debt)", () => {
  it("a última parcela absorve o centavo de arredondamento", () => {
    const p = gerarParcelas("installments", 10000, 3, "2026-01-10");
    expect(p.map((x) => x.valor)).toEqual([3333, 3333, 3334]);
    expect(p.reduce((s, x) => s + x.valor, 0)).toBe(10000);
  });

  it("divisão exata não deixa sobra", () => {
    expect(gerarParcelas("installments", 120000, 12, "2026-01-01").every((x) => x.valor === 10000)).toBe(true);
  });

  it("à vista vira uma parcela única, mesmo com quantidade informada", () => {
    expect(gerarParcelas("lump_sum", 55555, 6, "2026-03-05")).toEqual([
      { numero: 1, vencimento: "2026-03-05", valor: 55555 },
    ]);
  });

  it("vencimentos mês a mês, numerados a partir de 1", () => {
    const p = gerarParcelas("installments", 300, 3, "2026-11-15");
    expect(p.map((x) => [x.numero, x.vencimento])).toEqual([
      [1, "2026-11-15"],
      [2, "2026-12-15"],
      [3, "2027-01-15"],
    ]);
  });

  it("quantidade menor que 1 vira 1", () => {
    expect(gerarParcelas("installments", 100, 0, "2026-01-01")).toHaveLength(1);
  });

  it("total menor que o nº de parcelas: as primeiras ficam com 0", () => {
    expect(gerarParcelas("installments", 2, 3, "2026-01-01").map((x) => x.valor)).toEqual([0, 0, 2]);
  });
});

describe("entrada + parcelas", () => {
  const entrada = { valor: 30000, vencimento: "2026-12-18" };

  it("a entrada é a parcela 0 e só o restante é dividido", () => {
    const p = gerarParcelas("installments", 100000, 3, "2027-01-31", entrada);
    expect(p).toEqual([
      { numero: 0, vencimento: "2026-12-18", valor: 30000 },
      { numero: 1, vencimento: "2027-01-31", valor: 23333 },
      { numero: 2, vencimento: "2027-02-28", valor: 23333 },
      { numero: 3, vencimento: "2027-03-31", valor: 23334 },
    ]);
    expect(p.reduce((s, x) => s + x.valor, 0)).toBe(100000);
    expect(p.filter(ehEntrada)).toHaveLength(1);
  });

  it("precisa ser maior que zero e menor que o total", () => {
    expect([0, 1, 99, 100, 101].map((e) => entradaValida(e, 100))).toEqual([false, true, true, false, false]);
  });

  it("pagar só a entrada não quita a dívida e desconta do saldo", () => {
    const parcelas = gerarParcelas("installments", 100000, 1, "2027-01-31", entrada).map((p) => ({ ...p, id: `p${p.numero}`, pagaEm: null }));
    const n = { id: "n", modo: "installments" as const, total: 100000, quantidadeParcelas: 1, negociadaEm: "2026-12-18", observacoes: null };
    const d: Divida = { ...base, status: "renegotiated", negociacoes: [{ ...n, parcelas }] };
    expect(quitaAoPagar(d, "p0")).toBe(false);
    const paga = { ...d, negociacoes: [{ ...n, parcelas: [{ ...parcelas[0], pagaEm: "2026-12-18" }, parcelas[1]] }] };
    expect([totalPago(paga), saldoEmAberto(paga)]).toEqual([30000, 70000]);
    expect(quitaAoPagar(paga, "p1")).toBe(true);
  });
});

describe("somarMeses", () => {
  it("dia 31 em mês curto vai para o último dia (como o Postgres)", () => {
    expect(somarMeses("2026-01-31", 1)).toBe("2026-02-28");
    expect(somarMeses("2028-01-31", 1)).toBe("2028-02-29");
    expect(somarMeses("2026-01-31", 2)).toBe("2026-03-31");
  });
});

const base: Divida = {
  id: "d1",
  credor: "Banco X",
  descricao: null,
  valorOriginal: 150000,
  status: "open",
  negociacoes: [],
};

const renegociada: Divida = {
  ...base,
  status: "renegotiated",
  negociacoes: [
    {
      id: "n1",
      modo: "installments",
      total: 90000,
      quantidadeParcelas: 3,
      negociadaEm: "2026-01-01",
      observacoes: null,
      parcelas: [
        { id: "p1", numero: 1, vencimento: "2026-01-10", valor: 30000, pagaEm: "2026-01-09" },
        { id: "p2", numero: 2, vencimento: "2026-02-10", valor: 30000, pagaEm: null },
        { id: "p3", numero: 3, vencimento: "2026-03-10", valor: 30000, pagaEm: null },
      ],
    },
  ],
};

describe("saldo em aberto", () => {
  it("sem renegociação: valor original", () => {
    expect(saldoEmAberto(base)).toBe(150000);
  });
  it("renegociada: soma das parcelas não pagas", () => {
    expect(saldoEmAberto(renegociada)).toBe(60000);
  });
  it("quitada: zero", () => {
    expect(saldoEmAberto({ ...base, status: "paid" })).toBe(0);
  });
  it("total de várias dívidas", () => {
    expect(totalEmAberto([base, renegociada, { ...base, status: "paid" }])).toBe(210000);
  });
});

describe("já pago", () => {
  it("soma só as parcelas pagas", () => {
    expect(totalPago(base)).toBe(0);
    expect(totalPago(renegociada)).toBe(30000);
  });
  it("quitada sem parcelas conta o valor original", () => {
    expect(totalPago({ ...base, status: "paid" })).toBe(150000);
  });
  it("progresso de várias dívidas", () => {
    expect(progressoDasDividas([base, renegociada])).toEqual({ pago: 30000, aPagar: 210000 });
  });
});

describe("quitaAoPagar", () => {
  it("não quita se ainda sobra outra parcela aberta", () => {
    expect(quitaAoPagar(renegociada, "p2")).toBe(false);
  });
  it("quita ao pagar a última aberta", () => {
    const quase = {
      ...renegociada,
      negociacoes: [{ ...renegociada.negociacoes[0], parcelas: renegociada.negociacoes[0].parcelas.map((p) => (p.id === "p3" ? p : { ...p, pagaEm: "2026-02-01" })) }],
    };
    expect(quitaAoPagar(quase, "p3")).toBe(true);
  });
});

describe("desfazer enganos", () => {
  it("lista as parcelas já pagas", () => {
    expect(parcelasPagas(renegociada).map((p) => p.id)).toEqual(["p1"]);
    expect(parcelasPagas(base)).toEqual([]);
  });
  it("desmarcar parcela: quitada volta a renegociada; os outros status ficam", () => {
    expect(statusAoDesmarcar({ ...renegociada, status: "paid" })).toBe("renegotiated");
    expect(statusAoDesmarcar(renegociada)).toBe("renegotiated");
    expect(statusAoDesmarcar(base)).toBe("open");
  });
  it("só desfaz renegociação quando existe uma", () => {
    expect(podeDesfazerRenegociacao(renegociada)).toBe(true);
    expect(podeDesfazerRenegociacao(base)).toBe(false);
  });
});
