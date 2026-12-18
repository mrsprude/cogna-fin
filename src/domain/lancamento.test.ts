import { describe, expect, it } from "vitest";
import { filtrarLancamentos, type Lancamento, SEM_FILTRO, totaisDosLancamentos } from "./lancamento";

const l = (id: string, tipo: "expense" | "income", valor: number, categoriaId: string | null): Lancamento => ({
  id,
  tipo,
  valor,
  data: "2026-12-05",
  categoriaId,
  mesadaId: null,
  descricao: null,
  pagoPor: null,
  situacao: "paid",
});

const lista = [l("a", "expense", 10000, "mercado"), l("b", "expense", 5000, "lazer"), l("c", "expense", 2500, null), l("d", "income", 500000, "salario"), l("e", "expense", 1500, "mercado")];

describe("filtrarLancamentos", () => {
  it("sem filtro devolve tudo", () => {
    expect(filtrarLancamentos(lista, SEM_FILTRO)).toHaveLength(5);
  });
  it("por categoria", () => {
    expect(filtrarLancamentos(lista, { ...SEM_FILTRO, categoria: "mercado", tipo: "todos" }).map((x) => x.id)).toEqual(["a", "e"]);
  });
  it("sem categoria", () => {
    expect(filtrarLancamentos(lista, { ...SEM_FILTRO, categoria: "sem", tipo: "todos" }).map((x) => x.id)).toEqual(["c"]);
  });
  it("por tipo, combinado com categoria", () => {
    expect(filtrarLancamentos(lista, { ...SEM_FILTRO, categoria: "todas", tipo: "income" }).map((x) => x.id)).toEqual(["d"]);
    expect(filtrarLancamentos(lista, { ...SEM_FILTRO, categoria: "salario", tipo: "expense" })).toEqual([]);
  });
});

describe("filtro por situação", () => {
  it("mostra só despesas naquela situação; receita não aparece em Paga", () => {
    const comAberta = [...lista, { ...l("f", "expense", 900, "lazer"), situacao: "pending" as const }];
    expect(filtrarLancamentos(comAberta, { ...SEM_FILTRO, situacao: "pending" }).map((x) => x.id)).toEqual(["f"]);
    expect(filtrarLancamentos(comAberta, { ...SEM_FILTRO, situacao: "paid" }).map((x) => x.id)).toEqual(["a", "b", "c", "e"]);
  });
});

describe("totaisDosLancamentos", () => {
  it("separa receitas e despesas", () => {
    expect(totaisDosLancamentos(lista)).toEqual({ quantidade: 5, receitas: 500000, despesas: 19000 });
    expect(totaisDosLancamentos([])).toEqual({ quantidade: 0, receitas: 0, despesas: 0 });
  });
});
