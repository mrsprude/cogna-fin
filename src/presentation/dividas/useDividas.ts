"use client";

// Hook da tela de Dívidas: guarda a lista e o erro e chama os casos de uso.
// Hook = função do React que guarda estado e pode ser reaproveitada por telas.

import { useCallback, useEffect, useState } from "react";
import { cadastrarDivida, type EntradaCadastrarDivida } from "@/application/cadastrarDivida";
import { pagarParcela } from "@/application/pagarParcela";
import { type EntradaRenegociarDivida, renegociarDivida } from "@/application/renegociarDivida";
import type { Resultado } from "@/application/resultado";
import type { Divida, Parcela } from "@/domain/divida";
import type { DividaRepository } from "@/domain/repositorios";
import { hojeISO } from "@/presentation/format";

export function useDividas(repo: DividaRepository, espacoId: string | null) {
  const [dividas, setDividas] = useState<Divida[]>([]);
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      setDividas(await repo.listar());
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar as dívidas.");
      setDividas([]);
    }
  }, [repo]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  /** Mostra o erro, ou recarrega a lista se deu certo. Devolve o resultado ao formulário. */
  const concluir = useCallback(
    async (r: Resultado): Promise<Resultado> => {
      if (!r.ok) setErro(r.erro);
      else await carregar();
      return r;
    },
    [carregar]
  );

  const cadastrar = useCallback(
    async (entrada: EntradaCadastrarDivida): Promise<Resultado> => {
      setErro(null);
      if (!espacoId) return concluir({ ok: false, erro: "Espaço ainda carregando. Tente de novo." });
      return concluir(await cadastrarDivida(repo, espacoId, entrada));
    },
    [repo, espacoId, concluir]
  );

  const renegociar = useCallback(
    async (entrada: EntradaRenegociarDivida): Promise<Resultado> => {
      setErro(null);
      return concluir(await renegociarDivida(repo, entrada));
    },
    [repo, concluir]
  );

  const pagar = useCallback(
    async (divida: Divida, parcela: Parcela): Promise<Resultado> =>
      concluir(await pagarParcela(repo, divida, parcela.id, hojeISO())),
    [repo, concluir]
  );

  return { dividas, erro, cadastrar, renegociar, pagar };
}
