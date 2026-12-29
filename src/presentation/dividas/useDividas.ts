"use client";

// Hook da tela de Dívidas: guarda a lista e o erro e chama os casos de uso.
// Hook = função do React que guarda estado e pode ser reaproveitada por telas.

import { useCallback, useEffect, useState } from "react";
import { cadastrarDivida, type EntradaCadastrarDivida } from "@/application/cadastrarDivida";
import { desfazerRenegociacao } from "@/application/desfazerRenegociacao";
import { desmarcarParcela } from "@/application/desmarcarParcela";
import { editarDivida, type EntradaEditarDivida } from "@/application/editarDivida";
import { pagarParcela } from "@/application/pagarParcela";
import { removerDivida } from "@/application/removerDivida";
import { type EntradaRenegociarDivida, renegociarDivida } from "@/application/renegociarDivida";
import type { Resultado } from "@/application/resultado";
import type { Divida, Parcela } from "@/domain/divida";
import type { DividaRepository } from "@/domain/repositorios";
import { hojeISO } from "@/presentation/format";

export function useDividas(repo: DividaRepository, espacoId: string | null) {
  const [dividas, setDividas] = useState<Divida[] | null>(null) /* null = carregando */;
  const [erro, setErro] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    try {
      setDividas(await repo.listar());
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Erro ao carregar as dívidas.");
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

  // Editar: o erro aparece no próprio formulário do card (ele continua aberto).
  const editar = useCallback(
    async (dividaId: string, entrada: EntradaEditarDivida): Promise<Resultado> => {
      const r = await editarDivida(repo, dividaId, entrada);
      if (r.ok) {
        setErro(null);
        await carregar();
      }
      return r;
    },
    [repo, carregar]
  );

  const remover = useCallback(async (divida: Divida) => concluir(await removerDivida(repo, divida.id)), [repo, concluir]);
  const desfazer = useCallback(async (divida: Divida) => concluir(await desfazerRenegociacao(repo, divida)), [repo, concluir]);
  const desmarcar = useCallback(
    async (divida: Divida, parcela: Parcela) => concluir(await desmarcarParcela(repo, divida, parcela.id)),
    [repo, concluir]
  );

  return { dividas, erro, cadastrar, renegociar, pagar, editar, remover, desfazer, desmarcar };
}
