import { describe, expect, it } from "vitest";
import type { InvestimentoRepository } from "@/domain/repositorios";
import { cadastrarAtivo } from "./cadastrarAtivo";
import { registrarMovimento } from "./registrarMovimento";

function repoFalso() {
  const chamadas: unknown[][] = [];
  const repo: InvestimentoRepository = {
    listar: async () => [],
    cadastrar: async (...a) => void chamadas.push(["ativo", ...a]),
    registrarMovimento: async (...a) => void chamadas.push(["mov", ...a]),
    excluirMovimento: async () => {},
  };
  return { repo, chamadas };
}

describe("cadastrarAtivo", () => {
  it("cadastra com instituição vazia virando null", async () => {
    const { repo, chamadas } = repoFalso();
    expect((await cadastrarAtivo(repo, "h1", { nome: " Tesouro Selic ", tipo: "fixed_income", instituicao: "" })).ok).toBe(true);
    expect(chamadas).toEqual([["ativo", "h1", { nome: "Tesouro Selic", tipo: "fixed_income", instituicao: null }]]);
  });

  it("recusa nome vazio", async () => {
    expect(await cadastrarAtivo(repoFalso().repo, "h1", { nome: "", tipo: "fii", instituicao: null })).toEqual({
      ok: false,
      erro: "Informe o nome do investimento.",
    });
  });
});

describe("registrarMovimento", () => {
  const base = { ativoId: "a1", data: "2026-03-01" };

  it("aporte em centavos", async () => {
    const { repo, chamadas } = repoFalso();
    expect((await registrarMovimento(repo, "h1", { ...base, tipo: "deposit", valor: "1.000,00" })).ok).toBe(true);
    expect(chamadas).toEqual([["mov", "h1", { ativoId: "a1", data: "2026-03-01", tipo: "deposit", valor: 100000 }]]);
  });

  it("saldo pode ser zero; aporte e resgate não", async () => {
    const { repo } = repoFalso();
    expect((await registrarMovimento(repo, "h1", { ...base, tipo: "balance", valor: "0" })).ok).toBe(true);
    for (const tipo of ["deposit", "withdrawal"] as const) {
      expect(await registrarMovimento(repo, "h1", { ...base, tipo, valor: "0" })).toEqual({
        ok: false,
        erro: "Aporte e resgate precisam ser maiores que zero.",
      });
    }
  });

  it("recusa valor e data inválidos", async () => {
    const { repo } = repoFalso();
    expect((await registrarMovimento(repo, "h1", { ...base, tipo: "deposit", valor: "abc" })).ok).toBe(false);
    expect(await registrarMovimento(repo, "h1", { ...base, data: "", tipo: "deposit", valor: "10" })).toEqual({
      ok: false,
      erro: "Informe a data.",
    });
  });
});
