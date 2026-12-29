"use client";

// Hook da tela Investimentos: lista os ativos e chama os casos de uso.

import { useCallback, useEffect, useState } from "react";
import { cadastrarAtivo, type EntradaCadastrarAtivo } from "@/application/cadastrarAtivo";
import { excluirMovimento } from "@/application/excluirMovimento";
import { type EntradaRegistrarMovimento, registrarMovimento } from "@/application/registrarMovimento";
import type { Resultado } from "@/application/resultado";
import type { Ativo } from "@/domain/investimento";
import type { InvestimentoRepository } from "@/domain/repositorios";

export function useInvestimentos(repo: InvestimentoRepository, espacoId: string | null) {
  const [ativos, setAtivos] = useState<Ativo[] | null>(null) /* null = carregando */;
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      setAtivos(await repo.listar());
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar os investimentos.");
    }
  }, [repo]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const concluir = useCallback(
    async (r: Resultado): Promise<Resultado> => {
      if (!r.ok) setErro(r.erro);
      else await carregar();
      return r;
    },
    [carregar]
  );

  const semEspaco = (): Resultado => ({ ok: false, erro: "Espaço ainda carregando. Tente de novo." });

  const cadastrar = useCallback(
    async (entrada: EntradaCadastrarAtivo) => {
      setErro(null);
      return concluir(espacoId ? await cadastrarAtivo(repo, espacoId, entrada) : semEspaco());
    },
    [repo, espacoId, concluir]
  );

  const registrar = useCallback(
    async (entrada: EntradaRegistrarMovimento) => {
      setErro(null);
      return concluir(espacoId ? await registrarMovimento(repo, espacoId, entrada) : semEspaco());
    },
    [repo, espacoId, concluir]
  );

  const excluir = useCallback(
    async (movimentoId: string) => {
      setErro(null);
      return concluir(await excluirMovimento(repo, movimentoId));
    },
    [repo, concluir]
  );

  return { ativos, erro, cadastrar, registrar, excluir };
}
