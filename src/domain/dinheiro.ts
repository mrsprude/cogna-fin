// Regras de dinheiro do domínio. Dentro do código, dinheiro é sempre um
// número inteiro de CENTAVOS (R$ 12,34 = 1234), para não haver erro de
// arredondamento. Só vira "R$ 12,34" na tela (src/presentation/format.ts).
// O banco guarda reais com 2 casas (numeric(12,2)); a conversão fica aqui.

export type Centavos = number;

/**
 * Converte o que a pessoa digitou ("12", "12,5", "1.234,56", "12.50") em centavos.
 * Devolve null se o texto não for um valor válido (vazio, letras, negativo, 3+ casas).
 *
 * Com vírgula: a vírgula é o decimal e os pontos separam milhar ("1.234,56").
 * Sem vírgula: um ponto seguido de 1 ou 2 dígitos no fim é decimal ("12.5");
 * senão os pontos separam milhar ("1.234" = mil duzentos e trinta e quatro).
 */
export function paraCentavos(texto: string): Centavos | null {
  const t = texto.trim().replace(/\s|R\$/g, "");
  if (t === "") return null;

  let inteiro: string;
  let decimal = "";
  if (t.includes(",")) {
    const partes = t.split(",");
    if (partes.length !== 2) return null;
    [inteiro, decimal] = partes;
    if (inteiro !== "" && !/^\d{1,3}(\.\d{3})*$|^\d+$/.test(inteiro)) return null;
    inteiro = inteiro.replace(/\./g, "");
  } else {
    const m = /^(.*)\.(\d{1,2})$/.exec(t);
    if (m && /^\d+$/.test(m[1])) {
      inteiro = m[1];
      decimal = m[2];
    } else {
      if (!/^\d{1,3}(\.\d{3})*$|^\d+$/.test(t)) return null;
      inteiro = t.replace(/\./g, "");
    }
  }
  if (!/^\d{0,2}$/.test(decimal)) return null;
  if (inteiro === "" && decimal === "") return null;
  if (inteiro === "") inteiro = "0";

  return Number(inteiro) * 100 + Number(decimal.padEnd(2, "0"));
}

/** Valor vindo do banco (reais, ex.: 12.34 ou "12.34") para centavos. */
export function reaisParaCentavos(reais: number | string): Centavos {
  return Math.round(Number(reais) * 100);
}

/** Centavos para o formato que o banco espera (reais com 2 casas). */
export function centavosParaReais(centavos: Centavos): number {
  return centavos / 100;
}
