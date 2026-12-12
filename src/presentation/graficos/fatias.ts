// Contas dos gráficos circulares (sem React, para poder testar).

export type ItemGrafico = {
  nome: string;
  valor: number; // em centavos
  /** Posição fixa na paleta (1 a 6), para a cor seguir o item e não a posição. */
  cor?: number;
};

export type Fatia = {
  nome: string;
  valor: number;
  fracao: number; // de 0 a 1
  inicio: number; // fração do círculo onde a fatia começa (0 = topo)
  cor: number; // 1 a 6 = cores da paleta; 0 = cinza ("Outros")
};

/** No máximo 6 fatias: as 5 maiores e o resto somado em "Outros". */
export const MAX_FATIAS = 6;

export function fatias(itens: ItemGrafico[]): Fatia[] {
  const positivos = itens.filter((i) => i.valor > 0).sort((a, b) => b.valor - a.valor);
  const total = positivos.reduce((s, i) => s + i.valor, 0);
  if (total === 0) return [];

  let visiveis: { nome: string; valor: number; cor: number }[] = positivos.map((i, n) => ({
    nome: i.nome,
    valor: i.valor,
    cor: i.cor ?? n + 1,
  }));
  if (visiveis.length > MAX_FATIAS) {
    const resto = visiveis.slice(MAX_FATIAS - 1).reduce((s, i) => s + i.valor, 0);
    visiveis = [...visiveis.slice(0, MAX_FATIAS - 1), { nome: "Outros", valor: resto, cor: 0 }];
  }

  let inicio = 0;
  return visiveis.map((i) => {
    const fracao = i.valor / total;
    const f = { ...i, fracao, inicio };
    inicio += fracao;
    return f;
  });
}

/** "37%" — porcentagem arredondada para mostrar na tela. */
export function porcento(fracao: number): string {
  if (fracao > 0 && fracao < 0.01) return "<1%";
  return `${Math.round(fracao * 100)}%`;
}
