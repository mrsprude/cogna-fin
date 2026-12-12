"""Resumo financeiro de um período (mês, semestre ou ano).

Regras puras: não acessa banco, rede nem HTTP, então dá para testar sem Supabase.
Dinheiro sempre em centavos (int).

Regras de negócio:
- Parcelas de dívida entram como despesa no mês de vencimento (já vêm assim da
  view monthly_cashflow) e aparecem juntas na categoria "Dívidas (parcelas)".
- O teto de categoria é mensal: no semestre/ano compara com teto x nº de meses.
- Mesada: só os gastos lançados entram (como transactions); a mesada em si não.
"""
from __future__ import annotations

from dataclasses import dataclass, field
from datetime import date

MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"]

CHAVE_DIVIDAS = "__dividas__"
CHAVE_SEM_CATEGORIA = "__sem__"


@dataclass(frozen=True)
class Periodo:
    tipo: str  # "month", "semester" ou "year" (outro valor é tratado como mês)
    inicio: date  # primeiro dia do período
    fim: date  # primeiro dia DEPOIS do período
    meses: list[date]


@dataclass(frozen=True)
class LinhaFluxo:
    """Uma linha da view monthly_cashflow."""

    mes: str  # "AAAA-MM-01"
    tipo: str  # "income" ou "expense"
    categoria_id: str | None
    parcela_id: str | None  # preenchido quando é parcela de dívida
    centavos: int


@dataclass(frozen=True)
class Categoria:
    id: str
    nome: str
    teto_mensal_centavos: int | None


@dataclass
class TotalMes:
    mes: str
    receitas: int = 0
    despesas: int = 0

    @property
    def saldo(self) -> int:
        return self.receitas - self.despesas

    @property
    def rotulo(self) -> str:
        return MESES[int(self.mes[5:7]) - 1]


@dataclass(frozen=True)
class TotalCategoria:
    nome: str
    total: int
    teto: int | None  # teto do período inteiro (mensal x nº de meses)


@dataclass
class Resumo:
    periodo: Periodo
    receitas: int = 0
    despesas: int = 0
    parcelas_dividas: int = 0
    por_mes: list[TotalMes] = field(default_factory=list)
    por_categoria: list[TotalCategoria] = field(default_factory=list)

    @property
    def saldo(self) -> int:
        return self.receitas - self.despesas


def calcular_periodo(tipo: str, ano: int, mes: int, semestre: int) -> Periodo:
    """Devolve o período pedido. `mes` só vale para mês; `semestre` só para semestre."""
    if tipo == "year":
        primeiro, quantidade = 1, 12
    elif tipo == "semester":
        primeiro, quantidade = (1, 6) if semestre == 1 else (7, 6)
    else:
        primeiro, quantidade = mes, 1
    if not 1 <= primeiro <= 12:
        raise ValueError("mês inválido")
    meses = [date(ano, primeiro + i, 1) for i in range(quantidade)]
    if primeiro + quantidade > 12:
        fim = date(ano + 1, 1, 1)
    else:
        fim = date(ano, primeiro + quantidade, 1)
    return Periodo(tipo=tipo, inicio=meses[0], fim=fim, meses=meses)


def calcular_resumo(
    periodo: Periodo, linhas: list[LinhaFluxo], categorias: dict[str, Categoria]
) -> Resumo:
    resumo = Resumo(periodo=periodo)
    por_mes: dict[str, TotalMes] = {m.isoformat(): TotalMes(m.isoformat()) for m in periodo.meses}
    por_categoria: dict[str, int] = {}

    for linha in linhas:
        mes = por_mes.setdefault(linha.mes, TotalMes(linha.mes))
        if linha.tipo == "income":
            resumo.receitas += linha.centavos
            mes.receitas += linha.centavos
            continue
        resumo.despesas += linha.centavos
        mes.despesas += linha.centavos
        if linha.parcela_id:
            resumo.parcelas_dividas += linha.centavos
            chave = CHAVE_DIVIDAS
        else:
            chave = linha.categoria_id or CHAVE_SEM_CATEGORIA
        por_categoria[chave] = por_categoria.get(chave, 0) + linha.centavos

    n_meses = len(periodo.meses)
    totais: list[TotalCategoria] = []
    for chave, total in por_categoria.items():
        if chave == CHAVE_DIVIDAS:
            nome, teto_mensal = "Dívidas (parcelas)", None
        elif chave == CHAVE_SEM_CATEGORIA:
            nome, teto_mensal = "Sem categoria", None
        elif chave in categorias:
            nome, teto_mensal = categorias[chave].nome, categorias[chave].teto_mensal_centavos
        else:
            nome, teto_mensal = "Categoria removida", None
        teto = teto_mensal * n_meses if teto_mensal is not None else None
        totais.append(TotalCategoria(nome=nome, total=total, teto=teto))
    totais.sort(key=lambda c: c.total, reverse=True)

    resumo.por_mes = [por_mes[k] for k in sorted(por_mes)]
    resumo.por_categoria = totais
    return resumo
