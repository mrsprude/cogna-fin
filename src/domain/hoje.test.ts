import { describe, expect, it } from "vitest";
import type { Divida } from "./divida";
import { comFeitas, gastosDoDia, tarefasDoDia } from "./hoje";
import type { Lancamento } from "./lancamento";

const HOJE = "2026-12-29";
const l = (id: string, data: string, situacao: Lancamento["situacao"], tipo: Lancamento["tipo"] = "expense"): Lancamento => ({
  id, tipo, valor: 1000, data, situacao, categoriaId: null, mesadaId: null, descricao: null, pagoPor: null,
});
const parcela = (id: string, vencimento: string, pagaEm: string | null = null) => ({ id, numero: 1, vencimento, valor: 500, pagaEm });
const divida: Divida = {
  id: "d", credor: "Banco", descricao: null, valorOriginal: 2000, status: "renegotiated",
  negociacoes: [{
    id: "n", modo: "installments", total: 2000, quantidadeParcelas: 4, negociadaEm: "2026-10-01", observacoes: null,
    parcelas: [parcela("paga", "2026-11-28", "2026-11-28"), parcela("atrasada", "2026-12-28"), parcela("hoje", HOJE), parcela("futura", "2027-01-29")],
  }],
};
const chaves = (lista: { chave: string }[]) => lista.map((t) => t.chave);

describe("tarefasDoDia", () => {
  it("traz contas e parcelas de hoje e atrasadas, em ordem de vencimento", () => {
    const contas = [l("hoje", HOJE, "pending"), l("velha", "2026-12-01", "scheduled"), l("amanha", "2026-12-30", "pending")];
    expect(chaves(tarefasDoDia(contas, [divida], HOJE))).toEqual(["conta-velha", "parcela-atrasada", "conta-hoje", "parcela-hoje"]);
  });
  it("ignora receita e despesa já paga", () => {
    expect(tarefasDoDia([l("a", HOJE, "paid"), l("b", HOJE, "paid", "income")], [], HOJE)).toEqual([]);
  });
});

describe("comFeitas", () => {
  const [a, b] = tarefasDoDia([l("a", "2026-12-28", "pending"), l("b", HOJE, "pending")], [], HOJE);
  it("a marcada continua no mesmo lugar", () => {
    expect(comFeitas([b], [a]).map((x) => [x.tarefa.chave, x.feita])).toEqual([["conta-a", true], ["conta-b", false]]);
  });
  it("se voltou a ficar em aberto, aparece só como pendente", () => {
    expect(comFeitas([a, b], [a]).map((x) => x.feita)).toEqual([false, false]);
  });
});

describe("gastosDoDia", () => {
  it("soma só despesas pagas com a data de hoje", () => {
    const g = gastosDoDia([l("cafe", HOJE, "paid"), l("perfume", HOJE, "paid"), l("conta", HOJE, "pending"), l("ontem", "2026-12-28", "paid"), l("salario", HOJE, "paid", "income")], HOJE);
    expect([g.itens.map((x) => x.id), g.total]).toEqual([["cafe", "perfume"], 2000]);
  });
});
