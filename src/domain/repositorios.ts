// Interfaces de repositório: O QUE o app precisa ler e gravar, sem dizer COMO.
// As implementações com Supabase ficam em src/infrastructure/ (fase B3).
// Em caso de erro, os métodos lançam um Error com a mensagem para a tela.

import type { Categoria, NovaCategoria } from "./categoria";
import type { Centavos } from "./dinheiro";
import type { Divida, NovaDivida, Renegociacao, StatusDivida } from "./divida";
import type { Convite, Membro } from "./espaco";
import type { Ativo, NovoAtivo, NovoMovimento } from "./investimento";
import type { EdicaoLancamento, Lancamento, NovoLancamento, SituacaoLancamento } from "./lancamento";
import type { Mesada, NovaMesada } from "./mesada";
import type { EdicaoMeta, Meta, NovaMeta, StatusMeta } from "./meta";
import type { PedidoResumo, Resumo } from "./resumo";

export interface DividaRepository {
  listar(): Promise<Divida[]>;
  cadastrar(espacoId: string, divida: NovaDivida): Promise<void>;
  /** Cria a negociação e as parcelas de forma atômica (função SQL renegotiate_debt). */
  renegociar(dados: Renegociacao): Promise<void>;
  marcarParcelaPaga(parcelaId: string, data: string): Promise<void>;
  marcarQuitada(dividaId: string): Promise<void>;
  /** Corrige credor, descrição e valor original (não mexe nas parcelas). */
  editar(dividaId: string, divida: NovaDivida): Promise<void>;
  /** Apaga a dívida; renegociações e parcelas vão junto (on delete cascade). */
  remover(dividaId: string): Promise<void>;
  /** Apaga as renegociações (e parcelas) e volta a dívida para "em aberto". */
  desfazerRenegociacao(dividaId: string): Promise<void>;
  desmarcarParcelaPaga(parcelaId: string): Promise<void>;
  definirStatus(dividaId: string, status: StatusDivida): Promise<void>;
}

export interface CategoriaRepository {
  listar(): Promise<Categoria[]>;
  criar(espacoId: string, categoria: NovaCategoria): Promise<void>;
  /** Define o teto mensal (null remove o teto). */
  definirTeto(categoriaId: string, teto: Centavos | null): Promise<void>;
}

export interface LancamentoRepository {
  criar(espacoId: string, lancamento: NovoLancamento): Promise<void>;
  /** Lançamentos com data entre inicio e fim (inclusive), do mais novo para o mais antigo. */
  listar(inicio: string, fim: string): Promise<Lancamento[]>;
  /** Despesas ainda não pagas, de qualquer data. */
  listarEmAberto(): Promise<Lancamento[]>;
  atualizar(id: string, edicao: EdicaoLancamento): Promise<void>;
  mudarSituacao(id: string, situacao: SituacaoLancamento): Promise<void>;
  remover(id: string): Promise<void>;
}

export interface EspacoRepository {
  /** Id do usuário logado, ou null se não há sessão. */
  usuarioLogadoId(): Promise<string | null>;
  /** Id do espaço do usuário logado, ou null se ainda não tem. */
  meuEspacoId(): Promise<string | null>;
  /** Cria o espaço e põe o usuário como dono (função SQL create_household). */
  criar(nome: string, nomeExibido: string | null): Promise<string>;
  /** Entra num espaço pelo convite (função SQL accept_invite). */
  aceitarConvite(token: string, nomeExibido: string | null): Promise<string>;
  listarMembros(): Promise<Membro[]>;
  listarConvites(): Promise<Convite[]>;
  criarConvite(espacoId: string, email: string): Promise<void>;
  revogarConvite(conviteId: string): Promise<void>;
}

export interface ResumoRepository {
  /** Resumo do período, ou null se não há sessão (ainda carregando). */
  buscar(pedido: PedidoResumo): Promise<Resumo | null>;
}

export interface InvestimentoRepository {
  /** Ativos do espaço, cada um com todos os seus movimentos. */
  listar(): Promise<Ativo[]>;
  cadastrar(espacoId: string, ativo: NovoAtivo): Promise<void>;
  registrarMovimento(espacoId: string, movimento: NovoMovimento): Promise<void>;
  excluirMovimento(movimentoId: string): Promise<void>;
}

export interface MetaRepository {
  /** Metas de um ano do espaço de quem está logado. */
  listar(ano: number): Promise<Meta[]>;
  criar(espacoId: string, meta: NovaMeta): Promise<void>;
  editar(id: string, edicao: EdicaoMeta): Promise<void>;
  atualizarValor(id: string, valorAtual: Centavos): Promise<void>;
  mudarStatus(id: string, status: StatusMeta): Promise<void>;
  remover(id: string): Promise<void>;
}

export interface MesadaRepository {
  listar(): Promise<Mesada[]>;
  criar(espacoId: string, mesada: NovaMesada): Promise<void>;
  editar(id: string, mesada: NovaMesada): Promise<void>;
  definirAtiva(id: string, ativa: boolean): Promise<void>;
  remover(id: string): Promise<void>;
}
