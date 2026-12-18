"use client";

// Hook do Painel: ano e mês escolhidos, os 3 resumos (mês, semestre e ano),
// qual deles está aberto em detalhe, categorias e as ações de lançar e criar
// categoria, e a lista de lançamentos do período aberto, com editar e remover
// (tudo pelos casos de uso).

import { useCallback, useEffect, useState } from "react";
import { criarCategoria, type EntradaCriarCategoria } from "@/application/criarCategoria";
import { criarLancamento, type EntradaCriarLancamento } from "@/application/criarLancamento";
import { editarLancamento, type EntradaEditarLancamento } from "@/application/editarLancamento";
import { mudarSituacaoLancamento } from "@/application/mudarSituacaoLancamento";
import { removerLancamento } from "@/application/removerLancamento";
import type { Resultado } from "@/application/resultado";
import type { Categoria } from "@/domain/categoria";
import type { Lancamento } from "@/domain/lancamento";
import type { Mesada } from "@/domain/mesada";
import type { CategoriaRepository, LancamentoRepository, MesadaRepository, ResumoRepository } from "@/domain/repositorios";
import { intervaloDoPeriodo, type PedidoResumo, type Resumo, type TipoPeriodo } from "@/domain/resumo";

export const TIPOS: TipoPeriodo[] = ["month", "semester", "year"];
export type Resumos = Record<TipoPeriodo, Resumo | null>;
const VAZIO: Resumos = { month: null, semester: null, year: null };

export type RepositoriosPainel = {
  resumo: ResumoRepository;
  categorias: CategoriaRepository;
  mesadas: MesadaRepository;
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
  const [lancamentos, setLancamentos] = useState<Lancamento[] | null>(null);
  const [contas, setContas] = useState<Lancamento[]>([]); // despesas em aberto, de qualquer mês
  const [mesadas, setMesadas] = useState<Mesada[]>([]);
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

  const carregarLancamentos = useCallback(async () => {
    try {
      const { inicio, fim } = intervaloDoPeriodo(pedido);
      setLancamentos(await repos.lancamentos.listar(inicio, fim));
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar os lançamentos");
    }
  }, [repos, pedido]);

  const carregarContas = useCallback(async () => {
    try {
      setContas(await repos.lancamentos.listarEmAberto());
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar as contas a pagar");
    }
  }, [repos]);

  useEffect(() => {
    repos.mesadas.listar().then(setMesadas).catch(() => setMesadas([]));
  }, [repos]);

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
    carregarLancamentos();
  }, [carregarLancamentos]);
  useEffect(() => {
    carregarContas();
  }, [carregarContas]);
  useEffect(() => {
    carregarCategorias();
  }, [carregarCategorias]);

  const lancar = useCallback(
    async (entrada: EntradaCriarLancamento): Promise<Resultado> => {
      if (!espacoId) return { ok: false, erro: "Espaço ainda carregando. Tente de novo." };
      const r = await criarLancamento(repos.lancamentos, espacoId, entrada);
      if (!r.ok) setErro(r.erro);
      else await Promise.all([carregarResumo(), carregarLancamentos(), carregarContas()]);
      return r;
    },
    [repos, espacoId, carregarResumo, carregarLancamentos, carregarContas]
  );

  // Editar: o erro de validação aparece na própria linha (o formulário continua aberto).
  const editar = useCallback(
    async (id: string, entrada: EntradaEditarLancamento): Promise<Resultado> => {
      const r = await editarLancamento(repos.lancamentos, id, entrada);
      if (r.ok) await Promise.all([carregarResumo(), carregarLancamentos(), carregarContas()]);
      return r;
    },
    [repos, carregarResumo, carregarLancamentos, carregarContas]
  );

  const remover = useCallback(
    async (id: string): Promise<Resultado> => {
      const r = await removerLancamento(repos.lancamentos, id);
      if (!r.ok) setErro(r.erro);
      else await Promise.all([carregarResumo(), carregarLancamentos(), carregarContas()]);
      return r;
    },
    [repos, carregarResumo, carregarLancamentos, carregarContas]
  );

  // A situação não muda os totais, então o resumo não é recarregado.
  const pagar = useCallback(
    async (l: Lancamento): Promise<Resultado> => {
      setErro(null);
      const r = await mudarSituacaoLancamento(repos.lancamentos, l, "paid");
      if (!r.ok) setErro(r.erro);
      else await Promise.all([carregarLancamentos(), carregarContas()]);
      return r;
    },
    [repos, carregarLancamentos, carregarContas]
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

  return { pedido, setPedido, resumos, resumo: resumos[pedido.tipo], categorias, mesadas, lancamentos, contas, erro, lancar, novaCategoria, editar, remover, pagar };
}
