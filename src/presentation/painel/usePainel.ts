"use client";

// Hook do Painel: ano e mês escolhidos, os 3 resumos (mês, semestre e ano),
// qual deles está aberto em detalhe, categorias e as ações de lançar e criar
// categoria (pelos casos de uso).

import { useCallback, useEffect, useState } from "react";
import { criarCategoria, type EntradaCriarCategoria } from "@/application/criarCategoria";
import { criarLancamento, type EntradaCriarLancamento } from "@/application/criarLancamento";
import type { Resultado } from "@/application/resultado";
import type { Categoria } from "@/domain/categoria";
import type { CategoriaRepository, LancamentoRepository, ResumoRepository } from "@/domain/repositorios";
import type { PedidoResumo, Resumo, TipoPeriodo } from "@/domain/resumo";

export const TIPOS: TipoPeriodo[] = ["month", "semester", "year"];
export type Resumos = Record<TipoPeriodo, Resumo | null>;
const VAZIO: Resumos = { month: null, semester: null, year: null };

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
  const [resumos, setResumos] = useState<Resumos>(VAZIO);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [erro, setErro] = useState<string | null>(null);

  const carregarResumo = useCallback(async () => {
    setErro(null);
    try {
      // O semestre segue o mês escolhido; as 3 consultas vão juntas.
      const { ano, mes } = pedido;
      const semestre = mes <= 6 ? 1 : 2;
      const lista = await Promise.all(TIPOS.map((tipo) => repos.resumo.buscar({ tipo, ano, mes, semestre })));
      setResumos({ month: lista[0], semester: lista[1], year: lista[2] });
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar o resumo");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- trocar o card aberto não refaz as consultas
  }, [repos, pedido.ano, pedido.mes]);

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

  return { pedido, setPedido, resumos, resumo: resumos[pedido.tipo], categorias, erro, lancar, novaCategoria };
}
