// Base dos casos de uso.
// Caso de uso = uma ação da pessoa, do começo ao fim (ex.: "renegociar dívida").
// Todo caso de uso devolve um Resultado: ok com o valor, ou a mensagem de erro para a tela.

import type { z } from "zod";

export type Resultado<T = void> = { ok: true; valor: T } | { ok: false; erro: string };

export const sucesso = <T>(valor: T): Resultado<T> => ({ ok: true, valor });
export const falha = <T = never>(erro: string): Resultado<T> => ({ ok: false, erro });

/** Valida a entrada com o esquema Zod do caso de uso. */
export function validar<S extends z.ZodType>(esquema: S, entrada: unknown): Resultado<z.output<S>> {
  const r = esquema.safeParse(entrada);
  if (r.success) return sucesso(r.data);
  return falha(r.error.issues[0]?.message ?? "Dados inválidos.");
}

/** Roda a gravação e transforma um erro lançado pelo repositório em Resultado. */
export async function executar<T>(acao: () => Promise<T>): Promise<Resultado<T>> {
  try {
    return sucesso(await acao());
  } catch (e) {
    return falha(e instanceof Error ? e.message : "Erro inesperado.");
  }
}
