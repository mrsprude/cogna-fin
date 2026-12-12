"""Interfaces de repositório: O QUE o domínio precisa buscar, sem dizer COMO.

Repositório = objeto que busca e grava dados, escondendo de onde eles vêm.
A implementação com Supabase fica em backend/infrastructure/; nos testes
usamos uma versão falsa, em memória.
"""
from __future__ import annotations

from datetime import date
from typing import Protocol

from backend.domain.resumo import Categoria, LinhaFluxo


class FluxoRepository(Protocol):
    def listar_fluxo(self, inicio: date, fim: date) -> list[LinhaFluxo]:
        """Linhas de monthly_cashflow com mês em [inicio, fim)."""
        ...

    def listar_categorias(self) -> dict[str, Categoria]:
        """Categorias do espaço, indexadas pelo id."""
        ...
