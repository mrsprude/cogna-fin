"use client";

// Hook da tela Mesadas: mês escolhido, mesadas, gastos do mês e as ações.

import { useCallback, useEffect, useState } from "react";
import { definirMesadaAtiva, removerMesada } from "@/application/pausarMesada";
import { falha, type Resultado } from "@/application/resultado";
import { criarMesada, editarMesada, type EntradaMesada } from "@/application/salvarMesada";
import type { Lancamento } from "@/domain/lancamento";
import { type Mesada, ordenarMesadas } from "@/domain/mesada";
import type { LancamentoRepository, MesadaRepository } from "@/domain/repositorios";
import { intervaloDoPeriodo } from "@/domain/resumo";

export type RepositoriosMesadas = { mesadas: MesadaRepository; lancamentos: LancamentoRepository };

export function useMesadas(repos: RepositoriosMesadas, espacoId: string | null) {
  const [mes, setMes] = useState(() => ({ ano: new Date().getFullYear(), mes: new Date().getMonth() + 1 }));
  const [mesadas, setMesadas] = useState<Mesada[] | null>(null);
  const [lancamentos, setLancamentos] = useState<Lancamento[]>([]);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      const { inicio, fim } = intervaloDoPeriodo({ tipo: "month", ...mes });
      const [m, l] = await Promise.all([repos.mesadas.listar(), repos.lancamentos.listar(inicio, fim)]);
      setMesadas(ordenarMesadas(m));
      setLancamentos(l);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar as mesadas.");
    }
  }, [repos, mes]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const depois = useCallback(
    async (r: Resultado, erroNoTopo = false): Promise<Resultado> => {
      if (r.ok) {
        setErro(null);
        await carregar();
      } else if (erroNoTopo) setErro(r.erro);
      return r;
    },
    [carregar]
  );

  const criar = useCallback(
    async (e: EntradaMesada) =>
      espacoId ? depois(await criarMesada(repos.mesadas, espacoId, e)) : falha("Espaço ainda carregando. Tente de novo."),
    [repos, espacoId, depois]
  );
  const editar = useCallback(async (id: string, e: EntradaMesada) => depois(await editarMesada(repos.mesadas, id, e)), [repos, depois]);
  const definirAtiva = useCallback(
    async (id: string, ativa: boolean) => depois(await definirMesadaAtiva(repos.mesadas, id, ativa), true),
    [repos, depois]
  );
  const remover = useCallback(async (id: string) => depois(await removerMesada(repos.mesadas, id), true), [repos, depois]);

  return { mes, setMes, mesadas, lancamentos, erro, criar, editar, definirAtiva, remover };
}
