// Testes dos casos de uso com repositórios falsos (sem banco).

import { describe, expect, it } from "vitest";
import type { Divida } from "@/domain/divida";
import type { CategoriaRepository, DividaRepository, EspacoRepository, LancamentoRepository } from "@/domain/repositorios";
import { aceitarConvite, MENSAGEM_CONVITE_INVALIDO } from "./aceitarConvite";
import { cadastrarDivida } from "./cadastrarDivida";
import { criarCategoria } from "./criarCategoria";
import { criarConvite } from "./criarConvite";
import { criarEspaco } from "./criarEspaco";
import { criarLancamento } from "./criarLancamento";
import { pagarParcela } from "./pagarParcela";
import { renegociarDivida } from "./renegociarDivida";

function dividaRepoFalso() {
  const chamadas: [string, ...unknown[]][] = [];
  const repo: DividaRepository = {
    listar: async () => [],
    cadastrar: async (...a) => void chamadas.push(["cadastrar", ...a]),
    renegociar: async (...a) => void chamadas.push(["renegociar", ...a]),
    marcarParcelaPaga: async (...a) => void chamadas.push(["paga", ...a]),
    marcarQuitada: async (...a) => void chamadas.push(["quitada", ...a]),
  };
  return { repo, chamadas };
}

function espacoRepoFalso(aceitar: () => Promise<string> = async () => "h1") {
  const chamadas: [string, ...unknown[]][] = [];
  const repo: EspacoRepository = {
    usuarioLogadoId: async () => "u1",
    meuEspacoId: async () => null,
    criar: async (...a) => (chamadas.push(["criar", ...a]), "h1"),
    aceitarConvite: aceitar,
    listarMembros: async () => [],
    listarConvites: async () => [],
    criarConvite: async (...a) => void chamadas.push(["convite", ...a]),
    revogarConvite: async () => {},
  };
  return { repo, chamadas };
}

describe("cadastrarDivida", () => {
  it("converte o valor e limpa a descrição vazia", async () => {
    const { repo, chamadas } = dividaRepoFalso();
    const r = await cadastrarDivida(repo, "h1", { credor: " Banco X ", descricao: "  ", valorOriginal: "1.500,00" });
    expect(r.ok).toBe(true);
    expect(chamadas).toEqual([["cadastrar", "h1", { credor: "Banco X", descricao: null, valorOriginal: 150000 }]]);
  });

  it("recusa valor inválido sem chamar o banco", async () => {
    const { repo, chamadas } = dividaRepoFalso();
    const r = await cadastrarDivida(repo, "h1", { credor: "X", descricao: null, valorOriginal: "abc" });
    expect(r).toEqual({ ok: false, erro: "Valor original inválido. Use, por exemplo, 1.500,00." });
    expect(chamadas).toEqual([]);
  });

  it("recusa credor vazio", async () => {
    const r = await cadastrarDivida(dividaRepoFalso().repo, "h1", { credor: " ", descricao: null, valorOriginal: "10" });
    expect(r).toEqual({ ok: false, erro: "Informe o credor." });
  });
});

describe("renegociarDivida", () => {
  const base = { dividaId: "d1", total: "1.200,00", primeiroVencimento: "2026-01-10", observacoes: null };

  it("parcelada: manda total em centavos e o nº de parcelas", async () => {
    const { repo, chamadas } = dividaRepoFalso();
    expect((await renegociarDivida(repo, { ...base, modo: "installments", quantidadeParcelas: "6" })).ok).toBe(true);
    expect(chamadas[0][1]).toMatchObject({ total: 120000, quantidadeParcelas: 6, modo: "installments" });
  });

  it("à vista: sempre 1 parcela", async () => {
    const { repo, chamadas } = dividaRepoFalso();
    await renegociarDivida(repo, { ...base, modo: "lump_sum", quantidadeParcelas: 6 });
    expect(chamadas[0][1]).toMatchObject({ quantidadeParcelas: 1 });
  });

  it("recusa mais de 120 parcelas e data vazia", async () => {
    const { repo } = dividaRepoFalso();
    expect(await renegociarDivida(repo, { ...base, modo: "installments", quantidadeParcelas: 121 })).toEqual({
      ok: false,
      erro: "No máximo 120 parcelas.",
    });
    expect(
      await renegociarDivida(repo, { ...base, primeiroVencimento: "", modo: "installments", quantidadeParcelas: 2 })
    ).toEqual({ ok: false, erro: "Informe a data do 1º vencimento." });
  });

  it("erro do banco vira mensagem para a tela", async () => {
    const { repo } = dividaRepoFalso();
    repo.renegociar = async () => {
      throw new Error("Esta dívida já foi renegociada");
    };
    expect(await renegociarDivida(repo, { ...base, modo: "lump_sum", quantidadeParcelas: 1 })).toEqual({
      ok: false,
      erro: "Esta dívida já foi renegociada",
    });
  });
});

describe("pagarParcela", () => {
  const divida = (pagaP1: boolean): Divida => ({
    id: "d1",
    credor: "X",
    descricao: null,
    valorOriginal: 200,
    status: "renegotiated",
    negociacoes: [
      {
        id: "n1",
        modo: "installments",
        total: 200,
        quantidadeParcelas: 2,
        negociadaEm: "2026-01-01",
        observacoes: null,
        parcelas: [
          { id: "p1", numero: 1, vencimento: "2026-01-10", valor: 100, pagaEm: pagaP1 ? "2026-01-09" : null },
          { id: "p2", numero: 2, vencimento: "2026-02-10", valor: 100, pagaEm: null },
        ],
      },
    ],
  });

  it("não quita se sobra parcela aberta", async () => {
    const { repo, chamadas } = dividaRepoFalso();
    await pagarParcela(repo, divida(false), "p2", "2026-02-01");
    expect(chamadas).toEqual([["paga", "p2", "2026-02-01"]]);
  });

  it("quita a dívida ao pagar a última aberta", async () => {
    const { repo, chamadas } = dividaRepoFalso();
    await pagarParcela(repo, divida(true), "p2", "2026-02-01");
    expect(chamadas).toEqual([
      ["paga", "p2", "2026-02-01"],
      ["quitada", "d1"],
    ]);
  });
});

describe("criarLancamento", () => {
  const repoQueGuarda = () => {
    const recebidos: unknown[] = [];
    const repo: LancamentoRepository = {
      criar: async (...a) => void recebidos.push(a),
      listar: async () => [],
      atualizar: async () => undefined,
      remover: async () => undefined,
    };
    return { repo, recebidos };
  };
  const entrada = { tipo: "expense" as const, data: "2026-03-01", categoriaId: "", pagoPor: "u1", descricao: "" };

  it("grava em centavos, sem categoria quando vazia", async () => {
    const { repo, recebidos } = repoQueGuarda();
    expect((await criarLancamento(repo, "h1", { ...entrada, valor: "12,34" })).ok).toBe(true);
    expect(recebidos[0]).toEqual([
      "h1",
      { tipo: "expense", valor: 1234, data: "2026-03-01", categoriaId: null, mesadaId: null, pagoPor: "u1", descricao: null },
    ]);
  });

  it("recusa valor zero", async () => {
    expect(await criarLancamento(repoQueGuarda().repo, "h1", { ...entrada, valor: "0" })).toEqual({
      ok: false,
      erro: "O valor precisa ser maior que zero.",
    });
  });
});

describe("categoria, espaço e convite", () => {
  it("criarCategoria recusa nome vazio", async () => {
    const repo: CategoriaRepository = { listar: async () => [], criar: async () => {}, definirTeto: async () => {} };
    expect(await criarCategoria(repo, "h1", { nome: "  ", tipo: "expense" })).toEqual({
      ok: false,
      erro: "Informe o nome da categoria.",
    });
  });

  it("criarEspaco devolve o id criado", async () => {
    const { repo, chamadas } = espacoRepoFalso();
    expect(await criarEspaco(repo, { nome: "Nossa casa", nomeExibido: "" })).toEqual({ ok: true, valor: "h1" });
    expect(chamadas).toEqual([["criar", "Nossa casa", null]]);
  });

  it("aceitarConvite troca qualquer erro do banco pela mensagem amigável", async () => {
    const { repo } = espacoRepoFalso(async () => {
      throw new Error("Convite inválido");
    });
    expect(await aceitarConvite(repo, { token: "abc", nomeExibido: null })).toEqual({
      ok: false,
      erro: MENSAGEM_CONVITE_INVALIDO,
    });
  });

  it("criarConvite normaliza o email e recusa email inválido", async () => {
    const { repo, chamadas } = espacoRepoFalso();
    expect((await criarConvite(repo, "h1", { email: " Marido@Email.com " })).ok).toBe(true);
    expect(chamadas).toEqual([["convite", "h1", "marido@email.com"]]);
    expect(await criarConvite(repo, "h1", { email: "não é email" })).toEqual({ ok: false, erro: "Email inválido." });
  });
});
