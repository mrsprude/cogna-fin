import { describe, expect, it } from "vitest";
import type { MesadaRepository } from "@/domain/repositorios";
import { definirMesadaAtiva, removerMesada } from "./pausarMesada";
import { criarMesada, editarMesada } from "./salvarMesada";

function repoFalso() {
  const chamadas: unknown[][] = [];
  const repo: MesadaRepository = {
    listar: async () => [],
    criar: async (...a) => void chamadas.push(["criar", ...a]),
    editar: async (...a) => void chamadas.push(["editar", ...a]),
    definirAtiva: async (...a) => void chamadas.push(["ativa", ...a]),
    remover: async (...a) => void chamadas.push(["remover", ...a]),
  };
  return { repo, chamadas };
}

describe("criar e editar mesada", () => {
  it("grava nome sem espaços e valor em centavos (zero é permitido)", async () => {
    const { repo, chamadas } = repoFalso();
    expect((await criarMesada(repo, "h1", { pessoa: " Mellissa ", valorMensal: "500,00" })).ok).toBe(true);
    expect((await editarMesada(repo, "a1", { pessoa: "Marido", valorMensal: "0" })).ok).toBe(true);
    expect(chamadas).toEqual([
      ["criar", "h1", { pessoa: "Mellissa", valorMensal: 50000 }],
      ["editar", "a1", { pessoa: "Marido", valorMensal: 0 }],
    ]);
  });

  it("recusa nome vazio e valor inválido", async () => {
    const { repo, chamadas } = repoFalso();
    expect(await criarMesada(repo, "h1", { pessoa: " ", valorMensal: "500" })).toEqual({ ok: false, erro: "Informe de quem é a mesada." });
    expect((await criarMesada(repo, "h1", { pessoa: "Ana", valorMensal: "quinhentos" })).ok).toBe(false);
    expect((await editarMesada(repo, "", { pessoa: "Ana", valorMensal: "500" })).ok).toBe(false);
    expect(chamadas).toHaveLength(0);
  });
});

describe("pausar e remover", () => {
  it("mudam pelo id e recusam id vazio", async () => {
    const { repo, chamadas } = repoFalso();
    expect((await definirMesadaAtiva(repo, "a1", false)).ok).toBe(true);
    expect((await removerMesada(repo, "a1")).ok).toBe(true);
    expect((await removerMesada(repo, "")).ok).toBe(false);
    expect(chamadas).toEqual([
      ["ativa", "a1", false],
      ["remover", "a1"],
    ]);
  });
});
