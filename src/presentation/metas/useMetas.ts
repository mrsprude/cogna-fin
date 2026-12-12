"use client";

// Hook da tela Metas: ano escolhido, metas desse ano e as ações (pelos casos de uso).

import { useCallback, useEffect, useState } from "react";
import { atualizarValorMeta } from "@/application/atualizarValorMeta";
import { criarMeta, type EntradaCriarMeta } from "@/application/criarMeta";
import { editarMeta, type EntradaEditarMeta } from "@/application/editarMeta";
import { mudarStatusMeta } from "@/application/mudarStatusMeta";
import { removerMeta } from "@/application/removerMeta";
import { falha, type Resultado } from "@/application/resultado";
import { type Meta, ordenarMetas, type StatusMeta } from "@/domain/meta";
import type { MetaRepository } from "@/domain/repositorios";

export function useMetas(repo: MetaRepository, espacoId: string | null) {
  const [ano, setAno] = useState(() => new Date().getFullYear());
  const [metas, setMetas] = useState<Meta[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      setMetas(ordenarMetas(await repo.listar(ano)));
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar as metas.");
    }
  }, [repo, ano]);

  useEffect(() => {
    setMetas(null);
    carregar();
  }, [carregar]);

  /** Depois de uma ação: se deu certo recarrega; o erro volta para quem chamou mostrar. */
  const depois = useCallback(
    async (r: Resultado): Promise<Resultado> => {
      if (r.ok) {
        setErro(null);
        await carregar();
      }
      return r;
    },
    [carregar]
  );

  const criar = useCallback(
    async (entrada: Omit<EntradaCriarMeta, "ano">) =>
      espacoId ? depois(await criarMeta(repo, espacoId, { ...entrada, ano })) : falha("Espaço ainda carregando. Tente de novo."),
    [repo, espacoId, ano, depois]
  );
  const editar = useCallback(
    async (id: string, entrada: EntradaEditarMeta) => depois(await editarMeta(repo, id, entrada)),
    [repo, depois]
  );
  const atualizarValor = useCallback(
    async (id: string, valor: string) => depois(await atualizarValorMeta(repo, id, valor)),
    [repo, depois]
  );
  // Mudar situação e remover não têm formulário: o erro aparece no topo da tela.
  const mudarStatus = useCallback(
    async (id: string, status: StatusMeta) => {
      const r = await depois(await mudarStatusMeta(repo, id, status));
      if (!r.ok) setErro(r.erro);
      return r;
    },
    [repo, depois]
  );
  const remover = useCallback(
    async (id: string) => {
      const r = await depois(await removerMeta(repo, id));
      if (!r.ok) setErro(r.erro);
      return r;
    },
    [repo, depois]
  );

  return { ano, setAno, metas, erro, criar, editar, atualizarValor, mudarStatus, remover };
}
