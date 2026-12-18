import { describe, expect, it } from "vitest";
import { contasAPagar, prazoDaConta, situacaoSugerida, somarDias } from "./contasAPagar";
import type { Lancamento } from "./lancamento";

const HOJE = "2026-12-28";
const conta = (id: string, data: string, situacao: Lancamento["situacao"], tipo: Lancamento["tipo"] = "expense"): Lancamento => ({
  id, tipo, valor: 1000, data, situacao, categoriaId: null, mesadaId: null, descricao: null, pagoPor: null,
});

describe("situacaoSugerida", () => {
  it("só data futura nasce a pagar", () => {
    expect(["2026-12-27", HOJE, "2026-12-29"].map((d) => situacaoSugerida(d, HOJE))).toEqual(["paid", "paid", "pending"]);
  });
});

describe("prazoDaConta", () => {
  it("vence hoje ainda não é vencida; ontem já é", () => {
    expect(prazoDaConta(conta("a", HOJE, "pending"), HOJE)).toBe("proxima");
    expect(prazoDaConta(conta("a", "2026-12-27", "pending"), HOJE)).toBe("vencida");
  });
  it("agendada com a data passada pede para conferir", () => {
    expect(prazoDaConta(conta("a", "2026-12-27", "scheduled"), HOJE)).toBe("conferir");
  });
  it("aviso de 7 dias vira o ano", () => {
    expect(somarDias(HOJE, 7)).toBe("2027-01-04");
    expect(prazoDaConta(conta("a", "2027-01-04", "pending"), HOJE)).toBe("proxima");
    expect(prazoDaConta(conta("a", "2027-01-05", "scheduled"), HOJE)).toBe("depois");
  });
  it("paga e receita não têm prazo", () => {
    expect(prazoDaConta(conta("a", "2026-12-01", "paid"), HOJE)).toBeNull();
    expect(prazoDaConta(conta("a", "2026-12-01", "paid", "income"), HOJE)).toBeNull();
  });
});

describe("contasAPagar", () => {
  it("agrupa por prazo, em ordem de data, e soma só o que está em aberto", () => {
    const c = contasAPagar(
      [conta("d", "2027-02-01", "pending"), conta("p", HOJE, "scheduled"), conta("v2", "2026-12-20", "pending"), conta("v1", "2026-12-10", "pending"), conta("ok", HOJE, "paid")],
      HOJE
    );
    expect(c.vencida.map((x) => x.id)).toEqual(["v1", "v2"]);
    expect([c.proxima[0].id, c.depois[0].id, c.conferir.length]).toEqual(["p", "d", 0]);
    expect([c.quantidade, c.total]).toEqual([4, 4000]);
  });
});
