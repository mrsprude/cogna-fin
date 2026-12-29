"use client";

// Hook da tela Convidar: membros, convites e as ações (pelos casos de uso).

import { useCallback, useEffect, useState } from "react";
import { criarConvite, type EntradaCriarConvite } from "@/application/criarConvite";
import type { Resultado } from "@/application/resultado";
import { revogarConvite } from "@/application/revogarConvite";
import type { Convite, Membro } from "@/domain/espaco";
import type { EspacoRepository } from "@/domain/repositorios";

export function useConvites(repo: EspacoRepository, espacoId: string | null) {
  const [membros, setMembros] = useState<Membro[] | null>(null) /* null = carregando */;
  const [convites, setConvites] = useState<Convite[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      const [m, c] = await Promise.all([repo.listarMembros(), repo.listarConvites()]);
      setMembros(m);
      setConvites(c);
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar os convites.");
    }
  }, [repo]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const convidar = useCallback(
    async (entrada: EntradaCriarConvite): Promise<Resultado> => {
      setErro(null);
      if (!espacoId) return { ok: false, erro: "Espaço ainda carregando. Tente de novo." };
      const r = await criarConvite(repo, espacoId, entrada);
      if (!r.ok) setErro(r.erro);
      else await carregar();
      return r;
    },
    [repo, espacoId, carregar]
  );

  const revogar = useCallback(
    async (conviteId: string) => {
      const r = await revogarConvite(repo, conviteId);
      if (!r.ok) setErro(r.erro);
      await carregar();
    },
    [repo, carregar]
  );

  return { membros, convites, erro, convidar, revogar };
}
