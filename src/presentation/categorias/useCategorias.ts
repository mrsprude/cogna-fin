"use client";

// Hook da tela Categorias: lista as categorias de despesa e salva o teto mensal.

import { useCallback, useEffect, useState } from "react";
import { definirTetoCategoria } from "@/application/definirTetoCategoria";
import type { Resultado } from "@/application/resultado";
import type { Categoria } from "@/domain/categoria";
import type { CategoriaRepository } from "@/domain/repositorios";

export function useCategorias(repo: CategoriaRepository) {
  const [categorias, setCategorias] = useState<Categoria[] | null>(null) /* null = carregando */;
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      setCategorias((await repo.listar()).filter((c) => c.tipo === "expense"));
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar as categorias.");
    }
  }, [repo]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const salvarTeto = useCallback(
    async (categoria: Categoria, teto: string): Promise<Resultado> => {
      setErro(null);
      const r = await definirTetoCategoria(repo, categoria, { teto });
      if (!r.ok) setErro(`${categoria.nome}: ${r.erro}`);
      else await carregar();
      return r;
    },
    [repo, carregar]
  );

  return { categorias, erro, salvarTeto };
}
