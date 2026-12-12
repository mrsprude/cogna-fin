// Metas do ano do casal. Regras puras, valores em centavos, datas "AAAA-MM-DD".
// O progresso é manual: o casal informa quanto já juntou (valor atual).

import type { Centavos } from "./dinheiro";

export type TipoMeta = "savings" | "debt_payoff" | "spending_limit" | "investment" | "other";
export type StatusMeta = "active" | "done" | "dropped";

export const TIPOS_META: TipoMeta[] = ["savings", "debt_payoff", "spending_limit", "investment", "other"];

export const NOMES_TIPO_META: Record<TipoMeta, string> = {
  savings: "Guardar dinheiro",
  debt_payoff: "Quitar dívida",
  spending_limit: "Limite de gastos",
  investment: "Investir",
  other: "Outra",
};

export const NOMES_STATUS_META: Record<StatusMeta, string> = {
  active: "Em andamento",
  done: "Concluída",
  dropped: "Desistimos",
};

export type Meta = {
  id: string;
  ano: number;
  titulo: string;
  tipo: TipoMeta;
  valorAlvo: Centavos | null; // null = meta sem valor (ex.: "fazer o planejamento")
  valorAtual: Centavos;
  prazo: string | null;
  status: StatusMeta;
  observacoes: string | null;
};

export type NovaMeta = Omit<Meta, "id" | "valorAtual" | "status">;
export type EdicaoMeta = Omit<NovaMeta, "ano">;

/** Fração do alvo já alcançada (pode passar de 1); null quando a meta não tem valor. */
export function progressoDaMeta(m: Pick<Meta, "valorAlvo" | "valorAtual">): number | null {
  if (m.valorAlvo === null || m.valorAlvo <= 0) return null;
  return m.valorAtual / m.valorAlvo;
}

/** O valor atual já chegou ao alvo? (sugere marcar como concluída) */
export function alvoAtingido(m: Pick<Meta, "valorAlvo" | "valorAtual">): boolean {
  const p = progressoDaMeta(m);
  return p !== null && p >= 1;
}

/** Quanto ainda falta para o alvo (nunca negativo); null sem valor alvo. */
export function faltaParaAlvo(m: Pick<Meta, "valorAlvo" | "valorAtual">): Centavos | null {
  if (m.valorAlvo === null) return null;
  return Math.max(0, m.valorAlvo - m.valorAtual);
}

/** Prazo vencido para uma meta ainda em andamento (hoje = "AAAA-MM-DD"). */
export function prazoVencido(m: Pick<Meta, "prazo" | "status">, hoje: string): boolean {
  return m.status === "active" && m.prazo !== null && m.prazo < hoje;
}

/** Placar do ano: concluídas sobre as que contam (desistidas não contam). */
export function placarDoAno(metas: Pick<Meta, "status">[]): { concluidas: number; total: number } {
  const contam = metas.filter((m) => m.status !== "dropped");
  return { concluidas: contam.filter((m) => m.status === "done").length, total: contam.length };
}

/** Em andamento primeiro (por prazo, sem prazo no fim), depois concluídas, depois desistidas. */
export function ordenarMetas(metas: Meta[]): Meta[] {
  const peso: Record<StatusMeta, number> = { active: 0, done: 1, dropped: 2 };
  return [...metas].sort(
    (a, b) =>
      peso[a.status] - peso[b.status] ||
      (a.prazo ?? "9999-12-31").localeCompare(b.prazo ?? "9999-12-31") ||
      a.titulo.localeCompare(b.titulo, "pt-BR")
  );
}
