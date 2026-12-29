"use client";

// Hook do Painel: ano e mês escolhidos, os 3 resumos (mês, semestre e ano),
// qual deles está aberto em detalhe, categorias e as ações de lançar e criar
// categoria, e a lista de lançamentos do período aberto, com editar e remover
// e o quadro "Hoje", com contas, parcelas e gastos do dia (tudo pelos casos de uso).

import { useCallback, useEffect, useState } from "react";
import { criarCategoria, type EntradaCriarCategoria } from "@/application/criarCategoria";
import { criarLancamento, type EntradaCriarLancamento } from "@/application/criarLancamento";
import { desmarcarParcela } from "@/application/desmarcarParcela";
import { editarLancamento, type EntradaEditarLancamento } from "@/application/editarLancamento";
import { mudarSituacaoLancamento } from "@/application/mudarSituacaoLancamento";
import { pagarParcela } from "@/application/pagarParcela";
import { removerLancamento } from "@/application/removerLancamento";
import type { Resultado } from "@/application/resultado";
import type { Categoria } from "@/domain/categoria";
import type { Divida } from "@/domain/divida";
import type { TarefaDoDia } from "@/domain/hoje";
import type { Lancamento } from "@/domain/lancamento";
import type { Mesada } from "@/domain/mesada";
import type { CategoriaRepository, DividaRepository, LancamentoRepository, MesadaRepository, ResumoRepository } from "@/domain/repositorios";
import { intervaloDoPeriodo, type PedidoResumo, type Resumo, type TipoPeriodo } from "@/domain/resumo";
import { hojeISO } from "@/presentation/format";

export const TIPOS: TipoPeriodo[] = ["month", "semester", "year"];
export type Resumos = Record<TipoPeriodo, Resumo | null>;
const VAZIO: Resumos = { month: null, semester: null, year: null };

export type RepositoriosPainel = {
  resumo: ResumoRepository;
  categorias: CategoriaRepository;
  mesadas: MesadaRepository;
  lancamentos: LancamentoRepository;
  dividas: DividaRepository;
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
  const [dividas, setDividas] = useState<Divida[]>([]);
  const [gastosHoje, setGastosHoje] = useState<Lancamento[] | null>(null); // null = carregando
  const [feitas, setFeitas] = useState<TarefaDoDia[]>([]); // marcadas agora: ficam riscadas até sair da tela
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

  const carregarHoje = useCallback(async () => {
    try {
      const hoje = hojeISO();
      const [emAberto, listaDividas, deHoje] = await Promise.all([
        repos.lancamentos.listarEmAberto(),
        repos.dividas.listar(),
        repos.lancamentos.listar(hoje, hoje),
      ]);
      setContas(emAberto);
      setDividas(listaDividas);
      setGastosHoje(deHoje);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar as contas de hoje");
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
  // Recarrega ao voltar para o app: o dia pode ter virado com ele aberto.
  useEffect(() => {
    carregarHoje();
    const aoVoltar = () => {
      if (document.visibilityState === "visible") carregarHoje();
    };
    document.addEventListener("visibilitychange", aoVoltar);
    return () => document.removeEventListener("visibilitychange", aoVoltar);
  }, [carregarHoje]);
  useEffect(() => {
    carregarCategorias();
  }, [carregarCategorias]);

  // erroNoTopo = false: o próprio formulário mostra o erro.
  const lancar = useCallback(
    async (entrada: EntradaCriarLancamento, erroNoTopo = true): Promise<Resultado> => {
      if (!espacoId) return { ok: false, erro: "Espaço ainda carregando. Tente de novo." };
      const r = await criarLancamento(repos.lancamentos, espacoId, entrada);
      if (r.ok) await Promise.all([carregarResumo(), carregarLancamentos(), carregarHoje()]);
      else if (erroNoTopo) setErro(r.erro);
      return r;
    },
    [repos, espacoId, carregarResumo, carregarLancamentos, carregarHoje]
  );

  // Editar: o erro de validação aparece na própria linha (o formulário continua aberto).
  const editar = useCallback(
    async (id: string, entrada: EntradaEditarLancamento): Promise<Resultado> => {
      const r = await editarLancamento(repos.lancamentos, id, entrada);
      if (r.ok) setFeitas((f) => f.filter((t) => t.chave !== `conta-${id}`));
      if (r.ok) await Promise.all([carregarResumo(), carregarLancamentos(), carregarHoje()]);
      return r;
    },
    [repos, carregarResumo, carregarLancamentos, carregarHoje]
  );

  const remover = useCallback(
    async (id: string): Promise<Resultado> => {
      const r = await removerLancamento(repos.lancamentos, id);
      if (r.ok) setFeitas((f) => f.filter((t) => t.chave !== `conta-${id}`));
      if (!r.ok) setErro(r.erro);
      else await Promise.all([carregarResumo(), carregarLancamentos(), carregarHoje()]);
      return r;
    },
    [repos, carregarResumo, carregarLancamentos, carregarHoje]
  );

  // A situação não muda os totais, então o resumo não é recarregado.
  const pagar = useCallback(
    async (l: Lancamento): Promise<Resultado> => {
      setErro(null);
      const r = await mudarSituacaoLancamento(repos.lancamentos, l, "paid");
      if (!r.ok) setErro(r.erro);
      else await Promise.all([carregarLancamentos(), carregarHoje()]);
      return r;
    },
    [repos, carregarLancamentos, carregarHoje]
  );

  // Marcar e desfazer no quadro "Hoje". A dívida vem da lista atual, porque o
  // status dela muda quando a última parcela é paga ou desmarcada.
  const mudarTarefa = useCallback(
    async (t: TarefaDoDia, paga: boolean): Promise<Resultado> => {
      setErro(null);
      let r: Resultado;
      if (t.origem === "conta") {
        r = await mudarSituacaoLancamento(repos.lancamentos, t.lancamento, paga ? "paid" : t.lancamento.situacao);
      } else {
        const divida = dividas.find((d) => d.id === t.divida.id) ?? t.divida;
        r = await (paga ? pagarParcela(repos.dividas, divida, t.parcela.id, hojeISO()) : desmarcarParcela(repos.dividas, divida, t.parcela.id));
      }
      if (!r.ok) {
        setErro(r.erro);
        return r;
      }
      setFeitas((f) => [...f.filter((x) => x.chave !== t.chave), ...(paga ? [t] : [])]);
      await Promise.all([carregarHoje(), ...(t.origem === "conta" ? [carregarLancamentos()] : [])]);
      return r;
    },
    [repos, dividas, carregarHoje, carregarLancamentos]
  );
  const marcarTarefa = useCallback((t: TarefaDoDia) => mudarTarefa(t, true), [mudarTarefa]);
  const desfazerTarefa = useCallback((t: TarefaDoDia) => mudarTarefa(t, false), [mudarTarefa]);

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

  return { pedido, setPedido, resumos, resumo: resumos[pedido.tipo], categorias, mesadas, lancamentos, contas, dividas, gastosHoje, feitas, erro, lancar, novaCategoria, editar, remover, pagar, marcarTarefa, desfazerTarefa };
}
