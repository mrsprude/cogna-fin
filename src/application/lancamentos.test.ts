import { describe, expect, it } from "vitest";
import type { EdicaoLancamento } from "@/domain/lancamento";
import type { LancamentoRepository } from "@/domain/repositorios";
import { editarLancamento } from "./editarLancamento";
import { mudarSituacaoLancamento } from "./mudarSituacaoLancamento";
import { removerLancamento } from "./removerLancamento";

function repoFalso(opcoes: { falhar?: string } = {}) {
  const atualizados: [string, EdicaoLancamento][] = [];
  const removidos: string[] = [];
  const situacoes: [string, string][] = [];
  const repo: LancamentoRepository = {
    criar: async () => undefined,
    listar: async () => [],
    listarEmAberto: async () => [],
    mudarSituacao: async (id, s) => {
      if (opcoes.falhar) throw new Error(opcoes.falhar);
      situacoes.push([id, s]);
    },
    atualizar: async (id, e) => {
      if (opcoes.falhar) throw new Error(opcoes.falhar);
      atualizados.push([id, e]);
    },
    remover: async (id) => {
      if (opcoes.falhar) throw new Error(opcoes.falhar);
      removidos.push(id);
    },
  };
  return { repo, atualizados, removidos, situacoes };
}

const entrada = { tipo: "expense" as const, valor: "89,90", data: "2026-12-05", categoriaId: "", descricao: " Farmácia ", situacao: "pending" as const };

describe("editarLancamento", () => {
  it("valida e grava em centavos, só os campos editáveis", async () => {
    const { repo, atualizados } = repoFalso();
    expect((await editarLancamento(repo, "t1", entrada)).ok).toBe(true);
    expect(atualizados).toEqual([
      ["t1", { tipo: "expense", valor: 8990, data: "2026-12-05", categoriaId: null, mesadaId: null, descricao: "Farmácia", situacao: "pending" }],
    ]);
  });

  it("recusa valor inválido sem chamar o banco", async () => {
    const { repo, atualizados } = repoFalso();
    expect(await editarLancamento(repo, "t1", { ...entrada, valor: "abc" })).toEqual({
      ok: false,
      erro: "Valor inválido. Use, por exemplo, 12,34.",
    });
    expect(atualizados).toHaveLength(0);
  });

  it("recusa id vazio e repassa erro do banco", async () => {
    expect((await editarLancamento(repoFalso().repo, "", entrada)).ok).toBe(false);
    expect(await editarLancamento(repoFalso({ falhar: "sem permissão" }).repo, "t1", entrada)).toEqual({
      ok: false,
      erro: "sem permissão",
    });
  });
});

describe("mesada no lançamento", () => {
  it("despesa guarda a mesada; receita perde a mesada", async () => {
    const { repo, atualizados } = repoFalso();
    await editarLancamento(repo, "t1", { ...entrada, mesadaId: "m1" });
    await editarLancamento(repo, "t2", { ...entrada, tipo: "income", mesadaId: "m1" });
    expect(atualizados.map(([, e]) => e.mesadaId)).toEqual(["m1", null]);
  });
});

describe("situação do lançamento", () => {
  it("despesa virando receita deixa de estar a pagar", async () => {
    const { repo, atualizados } = repoFalso();
    await editarLancamento(repo, "t1", { ...entrada, tipo: "income" });
    expect(atualizados[0][1].situacao).toBe("paid");
  });

  it("marca a despesa; recusa receita; repassa erro do banco", async () => {
    const { repo, situacoes } = repoFalso();
    expect((await mudarSituacaoLancamento(repo, { id: "t1", tipo: "expense" }, "paid")).ok).toBe(true);
    expect((await mudarSituacaoLancamento(repo, { id: "t2", tipo: "income" }, "pending")).ok).toBe(false);
    expect(situacoes).toEqual([["t1", "paid"]]);
    const r = await mudarSituacaoLancamento(repoFalso({ falhar: "sem permissão" }).repo, { id: "t1", tipo: "expense" }, "paid");
    expect(r).toEqual({ ok: false, erro: "sem permissão" });
  });
});

describe("removerLancamento", () => {
  it("remove pelo id", async () => {
    const { repo, removidos } = repoFalso();
    expect((await removerLancamento(repo, "t1")).ok).toBe(true);
    expect(removidos).toEqual(["t1"]);
  });

  it("recusa id vazio e repassa erro do banco", async () => {
    expect((await removerLancamento(repoFalso().repo, "")).ok).toBe(false);
    expect(await removerLancamento(repoFalso({ falhar: "Lançamento não encontrado." }).repo, "t1")).toEqual({
      ok: false,
      erro: "Lançamento não encontrado.",
    });
  });
});
