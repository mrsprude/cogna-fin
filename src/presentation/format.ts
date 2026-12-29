import { somarDias } from "@/domain/contasAPagar";

export const brl = (n: number | string | null | undefined) =>
  Number(n ?? 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

export const MESES = [
  "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
  "Jul", "Ago", "Set", "Out", "Nov", "Dez",
];

/** Nomes completos dos meses, para títulos ("dezembro"). */
export const MESES_POR_EXTENSO = [
  "janeiro", "fevereiro", "março", "abril", "maio", "junho",
  "julho", "agosto", "setembro", "outubro", "novembro", "dezembro",
];

export const dataBR = (iso: string) => {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
};

export const hojeISO = () => {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

/** Centavos (domínio) para "R$ 1.234,56". */
export const brlCentavos = (centavos: number) => brl(centavos / 100);

/** Centavos para o texto de um campo de formulário ("1.234,56"). */
export const centavosParaTexto = (centavos: number) =>
  (centavos / 100).toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** "Hoje", "Ontem", "Amanhã" ou "5 de dezembro" (com o ano, se for outro). */
export function rotuloDoDia(iso: string, hoje: string): string {
  if (iso === hoje) return "Hoje";
  if (iso === somarDias(hoje, -1)) return "Ontem";
  if (iso === somarDias(hoje, 1)) return "Amanhã";
  const [ano, mes, dia] = iso.split("-");
  const texto = `${Number(dia)} de ${MESES_POR_EXTENSO[Number(mes) - 1]}`;
  return ano === hoje.slice(0, 4) ? texto : `${texto} de ${ano}`;
}
