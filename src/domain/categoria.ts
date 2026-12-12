// Categorias de receita ou despesa, com teto mensal opcional (só para despesas).

import type { Centavos } from "./dinheiro";

export type TipoLancamento = "expense" | "income";

export type Categoria = {
  id: string;
  nome: string;
  tipo: TipoLancamento;
  tetoMensal: Centavos | null;
};

export type NovaCategoria = { nome: string; tipo: TipoLancamento };
