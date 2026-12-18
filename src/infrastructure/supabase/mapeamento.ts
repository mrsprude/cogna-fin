// Conversão entre as linhas do banco (snake_case, valores em reais) e as
// entidades do domínio (camelCase, valores em centavos).

import type { Categoria, TipoLancamento } from "@/domain/categoria";
import { centavosParaReais, reaisParaCentavos } from "@/domain/dinheiro";
import type { Divida, ModoRenegociacao, Negociacao, Parcela, StatusDivida } from "@/domain/divida";
import type { Convite, Membro, Papel, StatusConvite } from "@/domain/espaco";
import type { Ativo, Movimento, TipoAtivo, TipoMovimento } from "@/domain/investimento";
import type { EdicaoLancamento, Lancamento, NovoLancamento, SituacaoLancamento } from "@/domain/lancamento";
import type { Mesada } from "@/domain/mesada";
import type { EdicaoMeta, Meta, NovaMeta, StatusMeta, TipoMeta } from "@/domain/meta";

type Numerico = number | string; // numeric do Postgres pode chegar como número ou texto

export type LinhaParcela = {
  id: string;
  number: number;
  due_date: string;
  amount: Numerico;
  paid_at: string | null;
};

export type LinhaNegociacao = {
  id: string;
  mode: ModoRenegociacao;
  total_amount: Numerico;
  installments_count: number;
  negotiated_on: string;
  notes: string | null;
  debt_installments: LinhaParcela[] | null;
};

export type LinhaDivida = {
  id: string;
  creditor: string;
  description: string | null;
  original_amount: Numerico;
  status: StatusDivida;
  debt_negotiations: LinhaNegociacao[] | null;
};

export type LinhaCategoria = {
  id: string;
  name: string;
  kind: TipoLancamento;
  monthly_budget: Numerico | null;
};

export type LinhaMembro = { user_id: string; display_name: string | null; role: Papel };
export type LinhaConvite = { id: string; email: string; token: string; status: StatusConvite };

export function parcelaDoBanco(l: LinhaParcela): Parcela {
  return {
    id: l.id,
    numero: l.number,
    vencimento: l.due_date,
    valor: reaisParaCentavos(l.amount),
    pagaEm: l.paid_at,
  };
}

export function negociacaoDoBanco(l: LinhaNegociacao): Negociacao {
  return {
    id: l.id,
    modo: l.mode,
    total: reaisParaCentavos(l.total_amount),
    quantidadeParcelas: l.installments_count,
    negociadaEm: l.negotiated_on,
    observacoes: l.notes,
    parcelas: (l.debt_installments ?? []).map(parcelaDoBanco).sort((a, b) => a.numero - b.numero),
  };
}

export function dividaDoBanco(l: LinhaDivida): Divida {
  return {
    id: l.id,
    credor: l.creditor,
    descricao: l.description,
    valorOriginal: reaisParaCentavos(l.original_amount),
    status: l.status,
    negociacoes: (l.debt_negotiations ?? []).map(negociacaoDoBanco),
  };
}

export function categoriaDoBanco(l: LinhaCategoria): Categoria {
  return {
    id: l.id,
    nome: l.name,
    tipo: l.kind,
    tetoMensal: l.monthly_budget === null ? null : reaisParaCentavos(l.monthly_budget),
  };
}

export function membroDoBanco(l: LinhaMembro): Membro {
  return { usuarioId: l.user_id, nomeExibido: l.display_name, papel: l.role };
}

export function conviteDoBanco(l: LinhaConvite): Convite {
  return { id: l.id, email: l.email, token: l.token, status: l.status };
}

export function lancamentoParaBanco(espacoId: string, n: NovoLancamento) {
  return {
    household_id: espacoId,
    type: n.tipo,
    amount: centavosParaReais(n.valor),
    occurred_on: n.data,
    category_id: n.categoriaId,
    allowance_id: n.mesadaId,
    paid_by: n.pagoPor,
    description: n.descricao,
    payment_status: n.situacao,
  };
}

export type LinhaLancamento = {
  id: string;
  type: TipoLancamento;
  amount: Numerico;
  occurred_on: string;
  category_id: string | null;
  allowance_id: string | null;
  description: string | null;
  paid_by: string | null;
  payment_status: SituacaoLancamento;
};

export function lancamentoDoBanco(l: LinhaLancamento): Lancamento {
  return {
    id: l.id,
    tipo: l.type,
    valor: reaisParaCentavos(l.amount),
    data: l.occurred_on,
    categoriaId: l.category_id,
    mesadaId: l.allowance_id,
    descricao: l.description,
    pagoPor: l.paid_by,
    situacao: l.payment_status,
  };
}

export function edicaoParaBanco(e: EdicaoLancamento) {
  return {
    type: e.tipo,
    amount: centavosParaReais(e.valor),
    occurred_on: e.data,
    category_id: e.categoriaId,
    allowance_id: e.mesadaId,
    description: e.descricao,
    payment_status: e.situacao,
  };
}

export type LinhaMovimento = { id: string; entry_date: string; kind: TipoMovimento; amount: Numerico };
export type LinhaInvestimento = {
  id: string;
  name: string;
  asset_type: TipoAtivo;
  institution: string | null;
  investment_entries: LinhaMovimento[] | null;
};

export function movimentoDoBanco(l: LinhaMovimento): Movimento {
  return { id: l.id, data: l.entry_date, tipo: l.kind, valor: reaisParaCentavos(l.amount) };
}

export function ativoDoBanco(l: LinhaInvestimento): Ativo {
  return {
    id: l.id,
    nome: l.name,
    tipo: l.asset_type,
    instituicao: l.institution,
    movimentos: (l.investment_entries ?? []).map(movimentoDoBanco),
  };
}

export type LinhaMeta = {
  id: string;
  year: number;
  title: string;
  kind: TipoMeta;
  target_amount: Numerico | null;
  current_amount: Numerico;
  due_date: string | null;
  status: StatusMeta;
  notes: string | null;
};

export function metaDoBanco(l: LinhaMeta): Meta {
  return {
    id: l.id,
    ano: l.year,
    titulo: l.title,
    tipo: l.kind,
    valorAlvo: l.target_amount === null ? null : reaisParaCentavos(l.target_amount),
    valorAtual: reaisParaCentavos(l.current_amount),
    prazo: l.due_date,
    status: l.status,
    observacoes: l.notes,
  };
}

export function edicaoMetaParaBanco(e: EdicaoMeta) {
  return {
    title: e.titulo,
    kind: e.tipo,
    target_amount: e.valorAlvo === null ? null : centavosParaReais(e.valorAlvo),
    due_date: e.prazo,
    notes: e.observacoes,
  };
}

export function novaMetaParaBanco(espacoId: string, m: NovaMeta) {
  return { household_id: espacoId, year: m.ano, ...edicaoMetaParaBanco(m) };
}

export type LinhaMesada = { id: string; person_name: string; monthly_amount: Numerico; active: boolean };

export function mesadaDoBanco(l: LinhaMesada): Mesada {
  return { id: l.id, pessoa: l.person_name, valorMensal: reaisParaCentavos(l.monthly_amount), ativa: l.active };
}
