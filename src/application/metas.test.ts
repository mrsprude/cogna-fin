import { describe, expect, it } from "vitest";
import type { MetaRepository } from "@/domain/repositorios";
import { atualizarValorMeta } from "./atualizarValorMeta";
import { criarMeta } from "./criarMeta";
import { editarMeta } from "./editarMeta";
import { mudarStatusMeta } from "./mudarStatusMeta";
import { removerMeta } from "./removerMeta";

function repoFalso() {
  const chamadas: unknown[][] = [];
  const repo: MetaRepository = {
    listar: async () => [],
    criar: async (...a) => void chamadas.push(["criar", ...a]),
    editar: async (...a) => void chamadas.push(["editar", ...a]),
    atualizarValor: async (...a) => void chamadas.push(["valor", ...a]),
    mudarStatus: async (...a) => void chamadas.push(["status", ...a]),
    remover: async (...a) => void chamadas.push(["remover", ...a]),
  };
  return { repo, chamadas };
}

const entrada = { titulo: " Reserva de emergência ", tipo: "savings" as const, valorAlvo: "10.000,00", prazo: "", observacoes: "" };

describe("criarMeta", () => {
  it("grava em centavos; vazios viram null", async () => {
    const { repo, chamadas } = repoFalso();
    expect((await criarMeta(repo, "h1", { ano: 2026, ...entrada })).ok).toBe(true);
    expect(chamadas).toEqual([
      [
        "criar",
        "h1",
        { ano: 2026, titulo: "Reserva de emergência", tipo: "savings", valorAlvo: 1000000, prazo: null, observacoes: null },
      ],
    ]);
  });

  it("valor alvo é opcional", async () => {
    const { repo, chamadas } = repoFalso();
    expect((await criarMeta(repo, "h1", { ano: 2026, ...entrada, valorAlvo: "" })).ok).toBe(true);
    expect((chamadas[0][2] as { valorAlvo: unknown }).valorAlvo).toBeNull();
  });

  it("recusa título vazio, alvo zero e tipo desconhecido", async () => {
    const { repo, chamadas } = repoFalso();
    expect(await criarMeta(repo, "h1", { ano: 2026, ...entrada, titulo: "  " })).toEqual({ ok: false, erro: "Dê um nome para a meta." });
    expect((await criarMeta(repo, "h1", { ano: 2026, ...entrada, valorAlvo: "0" })).ok).toBe(false);
    // @ts-expect-error tipo fora da lista
    expect((await criarMeta(repo, "h1", { ano: 2026, ...entrada, tipo: "viagem" })).ok).toBe(false);
    expect(chamadas).toHaveLength(0);
  });
});

describe("editarMeta", () => {
  it("grava os campos editáveis", async () => {
    const { repo, chamadas } = repoFalso();
    expect((await editarMeta(repo, "g1", { ...entrada, prazo: "2026-12-31" })).ok).toBe(true);
    expect(chamadas[0]).toEqual([
      "editar",
      "g1",
      { titulo: "Reserva de emergência", tipo: "savings", valorAlvo: 1000000, prazo: "2026-12-31", observacoes: null },
    ]);
  });
  it("recusa prazo em formato errado", async () => {
    expect(await editarMeta(repoFalso().repo, "g1", { ...entrada, prazo: "31/12/2026" })).toEqual({ ok: false, erro: "Prazo inválido." });
  });
});

describe("atualizarValorMeta", () => {
  it("aceita zero e grava em centavos", async () => {
    const { repo, chamadas } = repoFalso();
    expect((await atualizarValorMeta(repo, "g1", "2.500,50")).ok).toBe(true);
    expect((await atualizarValorMeta(repo, "g1", "0")).ok).toBe(true);
    expect(chamadas).toEqual([
      ["valor", "g1", 250050],
      ["valor", "g1", 0],
    ]);
  });
  it("recusa texto inválido", async () => {
    expect((await atualizarValorMeta(repoFalso().repo, "g1", "muito")).ok).toBe(false);
  });
});

describe("mudarStatusMeta e removerMeta", () => {
  it("mudam pelo id e recusam id vazio", async () => {
    const { repo, chamadas } = repoFalso();
    expect((await mudarStatusMeta(repo, "g1", "done")).ok).toBe(true);
    expect((await removerMeta(repo, "g1")).ok).toBe(true);
    expect((await mudarStatusMeta(repo, "", "done")).ok).toBe(false);
    expect((await removerMeta(repo, "")).ok).toBe(false);
    expect(chamadas).toEqual([
      ["status", "g1", "done"],
      ["remover", "g1"],
    ]);
  });
});
