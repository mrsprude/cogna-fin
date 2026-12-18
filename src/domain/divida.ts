// Dívidas, renegociações e parcelas. Regras puras: sem Supabase nem React.
// Valores em centavos; datas como texto ISO "AAAA-MM-DD".
// Os códigos de status e modo são os mesmos do banco.

import type { Centavos } from "./dinheiro";

export type StatusDivida = "open" | "renegotiated" | "paid";
export type ModoRenegociacao = "lump_sum" | "installments";

export type Parcela = {
  id: string;
  numero: number; // 0 = entrada
  vencimento: string;
  valor: Centavos;
  pagaEm: string | null;
};

export type Negociacao = {
  id: string;
  modo: ModoRenegociacao;
  total: Centavos;
  quantidadeParcelas: number; // sem contar a entrada
  negociadaEm: string;
  observacoes: string | null;
  parcelas: Parcela[];
};

export type Divida = {
  id: string;
  credor: string;
  descricao: string | null;
  valorOriginal: Centavos;
  status: StatusDivida;
  negociacoes: Negociacao[];
};

export type NovaDivida = {
  credor: string;
  descricao: string | null;
  valorOriginal: Centavos;
};

/** Pagamento inicial de uma renegociação parcelada, com valor e data próprios. */
export type Entrada = { valor: Centavos; vencimento: string };

export type Renegociacao = {
  dividaId: string;
  modo: ModoRenegociacao;
  total: Centavos; // já com a entrada
  quantidadeParcelas: number; // sem contar a entrada; ignorado à vista (vira 1)
  primeiroVencimento: string;
  entrada: Entrada | null; // só na parcelada
  observacoes: string | null;
};

export type ParcelaPrevista = { numero: number; vencimento: string; valor: Centavos };

/** Soma meses a uma data ISO; se o dia não existir no mês, usa o último dia (como o Postgres). */
export function somarMeses(iso: string, meses: number): string {
  const [a, m, d] = iso.split("-").map(Number);
  const alvo = new Date(Date.UTC(a, m - 1 + meses, 1));
  const ultimoDia = new Date(Date.UTC(alvo.getUTCFullYear(), alvo.getUTCMonth() + 1, 0)).getUTCDate();
  alvo.setUTCDate(Math.min(d, ultimoDia));
  return alvo.toISOString().slice(0, 10);
}

/**
 * Parcelas de uma renegociação — mesma regra da função SQL renegotiate_debt():
 * à vista = 1 parcela; cada parcela vence 1 mês depois da anterior;
 * todas valem total / n arredondado para baixo, e a ÚLTIMA absorve o centavo que sobra.
 * Com entrada, ela é a parcela de número 0 e só o restante é dividido em n.
 */
export function gerarParcelas(
  modo: ModoRenegociacao,
  total: Centavos,
  quantidade: number,
  primeiroVencimento: string,
  entrada: Entrada | null = null
): ParcelaPrevista[] {
  const n = modo === "lump_sum" ? 1 : Math.max(Math.trunc(quantidade) || 1, 1);
  const resto = total - (entrada?.valor ?? 0);
  const base = Math.floor(resto / n);
  const parcelas = Array.from({ length: n }, (_, i) => ({
    numero: i + 1,
    vencimento: somarMeses(primeiroVencimento, i),
    valor: i === n - 1 ? resto - base * (n - 1) : base,
  }));
  return entrada ? [{ numero: 0, ...entrada }, ...parcelas] : parcelas;
}

/** A entrada precisa ser maior que zero e deixar algo para parcelar. */
export function entradaValida(entrada: Centavos, total: Centavos): boolean {
  return entrada > 0 && entrada < total;
}

/** A parcela é a entrada da renegociação? */
export function ehEntrada(parcela: { numero: number }): boolean {
  return parcela.numero === 0;
}

/** Quanto ainda falta pagar: o valor original, ou a soma das parcelas não pagas se renegociada. */
export function saldoEmAberto(divida: Divida): Centavos {
  if (divida.status === "paid") return 0;
  const parcelas = divida.negociacoes.flatMap((n) => n.parcelas);
  if (parcelas.length === 0) return divida.valorOriginal;
  return parcelas.filter((p) => !p.pagaEm).reduce((soma, p) => soma + p.valor, 0);
}

/** Total ainda a pagar de várias dívidas. */
export function totalEmAberto(dividas: Divida[]): Centavos {
  return dividas.reduce((soma, d) => soma + saldoEmAberto(d), 0);
}

/** Quanto já foi pago de uma dívida (parcelas pagas, de qualquer negociação). */
export function totalPago(divida: Divida): Centavos {
  const pago = divida.negociacoes.flatMap((n) => n.parcelas).filter((p) => p.pagaEm).reduce((s, p) => s + p.valor, 0);
  if (divida.status === "paid" && pago === 0) return divida.valorOriginal; // quitada sem parcelas registradas
  return pago;
}

/** Já pago e ainda a pagar, somando várias dívidas (para o anel da tela Dívidas). */
export function progressoDasDividas(dividas: Divida[]): { pago: Centavos; aPagar: Centavos } {
  return {
    pago: dividas.reduce((s, d) => s + totalPago(d), 0),
    aPagar: totalEmAberto(dividas),
  };
}

/** Pagar esta parcela quita a dívida? (é a última parcela ainda aberta) */
export function quitaAoPagar(divida: Divida, parcelaId: string): boolean {
  return divida.negociacoes
    .flatMap((n) => n.parcelas)
    .filter((p) => p.id !== parcelaId && !p.pagaEm).length === 0;
}

/** Parcelas já pagas da dívida (de qualquer negociação). */
export function parcelasPagas(divida: Divida): Parcela[] {
  return divida.negociacoes.flatMap((n) => n.parcelas).filter((p) => p.pagaEm !== null);
}

/** Situação da dívida depois de desmarcar uma parcela paga: quitada volta a renegociada. */
export function statusAoDesmarcar(divida: Divida): StatusDivida {
  return divida.status === "paid" ? "renegotiated" : divida.status;
}

/** Só dá para desfazer a renegociação de uma dívida que tem renegociação. */
export function podeDesfazerRenegociacao(divida: Divida): boolean {
  return divida.negociacoes.length > 0;
}
