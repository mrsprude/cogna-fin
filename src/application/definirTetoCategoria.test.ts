import { describe, expect, it } from "vitest";
import type { Categoria } from "@/domain/categoria";
import type { CategoriaRepository } from "@/domain/repositorios";
import { definirTetoCategoria } from "./definirTetoCategoria";

function repoFalso() {
  const chamadas: [string, number | null][] = [];
  const repo: CategoriaRepository = {
    listar: async () => [],
    criar: async () => {},
    definirTeto: async (id, teto) => void chamadas.push([id, teto]),
  };
  return { repo, chamadas };
}

const mercado: Categoria = { id: "c1", nome: "Mercado", tipo: "expense", tetoMensal: null };

describe("definirTetoCategoria", () => {
  it("define o teto em centavos", async () => {
    const { repo, chamadas } = repoFalso();
    expect((await definirTetoCategoria(repo, mercado, { teto: "1.200,50" })).ok).toBe(true);
    expect(chamadas).toEqual([["c1", 120050]]);
  });

  it("campo vazio remove o teto", async () => {
    const { repo, chamadas } = repoFalso();
    expect((await definirTetoCategoria(repo, { ...mercado, tetoMensal: 80000 }, { teto: "  " })).ok).toBe(true);
    expect(chamadas).toEqual([["c1", null]]);
  });

  it("recusa zero e texto inválido", async () => {
    const { repo, chamadas } = repoFalso();
    for (const teto of ["0", "abc", "-10"]) {
      const r = await definirTetoCategoria(repo, mercado, { teto });
      expect(r.ok).toBe(false);
    }
    expect(chamadas).toEqual([]);
  });

  it("categoria de receita não tem teto", async () => {
    const { repo } = repoFalso();
    expect(await definirTetoCategoria(repo, { ...mercado, tipo: "income" }, { teto: "100" })).toEqual({
      ok: false,
      erro: "Só categorias de despesa têm teto.",
    });
  });

  it("erro do banco vira mensagem", async () => {
    const { repo } = repoFalso();
    repo.definirTeto = async () => {
      throw new Error("permission denied");
    };
    expect(await definirTetoCategoria(repo, mercado, { teto: "10" })).toEqual({ ok: false, erro: "permission denied" });
  });
});
