"""Caso de uso: gerar o resumo financeiro de um período.

Recebe o repositório por parâmetro (inversão de dependência): em produção vem
o do Supabase; nos testes, um falso em memória.
"""
from __future__ import annotations

from backend.domain.repositorios import FluxoRepository
from backend.domain.resumo import Periodo, Resumo, calcular_resumo


def gerar_resumo(repo: FluxoRepository, periodo: Periodo) -> Resumo:
    linhas = repo.listar_fluxo(periodo.inicio, periodo.fim)
    categorias = repo.listar_categorias()
    return calcular_resumo(periodo, linhas, categorias)
