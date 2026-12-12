"use client";

// Hook do Painel: período escolhido, resumo, categorias e as ações de
// lançar e criar categoria (pelos casos de uso).

import { useCallback, useEffect, useState } from "react";
import { criarCategoria, type EntradaCriarCategoria } from "@/application/criarCategoria";
import { criarLancamento, type EntradaCriarLancamento } from "@/application/criarLancamento";
import type { Resultado } from "@/application/resultado";
import type { Categoria } from "@/domain/categoria";
import type { CategoriaRepository, LancamentoRepository, ResumoRepository } from "@/domain/repositorios";
import type { PedidoResumo, Resumo } from "@/domain/resumo";

export type RepositoriosPainel = {
  resumo: ResumoRepository;
  categorias: CategoriaRepository;
  lancamentos: LancamentoRepository;
};

function pedidoInicial(): PedidoResumo {
  const hoje = new Date();
  return { tipo: "month", ano: hoje.getFullYear(), mes: hoje.getMonth() + 1, semestre: hoje.getMonth() < 6 ? 1 : 2 };
}

export function usePainel(repos: RepositoriosPainel, espacoId: string | null) {
  const [pedido, setPedido] = useState<PedidoResumo>(pedidoInicial);
  const [resumo, setResumo] = useState<Resumo | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [erro, setErro] = useState<string | null>(null);

  const carregarResumo = useCallback(async () => {
    setErro(null);
    try {
      const r = await repos.resumo.buscar(pedido);
      if (r) setResumo(r);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar o resumo");
    }
  }, [repos, pedido]);

  const carregarCategorias = useCallback(async () => {
    try {
      setCategorias(await repos.categorias.listar());
    } catch {
      setCategorias([]);
    }
  }, [repos]);

  useEffect(() => {
    carregarResumo();
  }, [carregarResumo]);
  useEffect(() => {
    carregarCategorias();
  }, [carregarCategorias]);

  const lancar = useCallback(
    async (entrada: EntradaCriarLancamento): Promise<Resultado> => {
      if (!espacoId) return { ok: false, erro: "Espaço ainda carregando. Tente de novo." };
      const r = await criarLancamento(repos.lancamentos, espacoId, entrada);
      if (!r.ok) setErro(r.erro);
      else await carregarResumo();
      return r;
    },
    [repos, espacoId, carregarResumo]
  );

  const novaCategoria = useCallback(
    async (entrada: EntradaCriarCategoria): Promise<Resultado> => {
      if (!espacoId) return { ok: false, erro: "Espaço ainda carregando. Tente de novo." };
      const r = await criarCategoria(repos.categorias, espacoId, entrada);
      if (!r.ok) setErro(r.erro);
      else await carregarCategorias();
      return r;
    },
    [repos, espacoId, carregarCategorias]
  );

  return { pedido, setPedido, resumo, categorias, erro, lancar, novaCategoria };
}
