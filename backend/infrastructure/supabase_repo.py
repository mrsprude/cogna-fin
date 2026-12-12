"""Repositório que lê os dados do Supabase pela API REST (PostgREST).

Usa o token do usuário logado: a RLS do banco continua valendo, então cada
pessoa só recebe as linhas do próprio espaço. Nunca usar chave de administrador.
"""
from __future__ import annotations

import json
import urllib.request
from datetime import date
from decimal import Decimal
from typing import Any

from backend.domain.resumo import Categoria, LinhaFluxo

PAGINA = 1000


def centavos(valor: Decimal | int | float | None) -> int | None:
    """Converte o valor do banco (reais, numeric(12,2)) para centavos."""
    if valor is None:
        return None
    return int((Decimal(str(valor)) * 100).to_integral_value())


class SupabaseFluxoRepository:
    def __init__(self, url: str, chave_publica: str, token_usuario: str) -> None:
        self._base = url.rstrip("/")
        self._chave = chave_publica
        self._token = token_usuario

    def _buscar_tudo(self, caminho: str) -> list[dict[str, Any]]:
        """GET paginado em /rest/v1/<caminho>. Erros HTTP sobem como urllib.error.HTTPError."""
        linhas: list[dict[str, Any]] = []
        inicio = 0
        while True:
            req = urllib.request.Request(
                f"{self._base}/rest/v1/{caminho}",
                headers={
                    "apikey": self._chave,
                    "Authorization": f"Bearer {self._token}",
                    "Range-Unit": "items",
                    "Range": f"{inicio}-{inicio + PAGINA - 1}",
                },
            )
            with urllib.request.urlopen(req, timeout=15) as resp:
                pedaco: list[dict[str, Any]] = json.loads(resp.read(), parse_float=Decimal)
            linhas.extend(pedaco)
            if len(pedaco) < PAGINA:
                return linhas
            inicio += PAGINA

    def listar_fluxo(self, inicio: date, fim: date) -> list[LinhaFluxo]:
        linhas = self._buscar_tudo(
            "monthly_cashflow?select=month,type,category_id,debt_installment_id,amount"
            f"&month=gte.{inicio.isoformat()}&month=lt.{fim.isoformat()}"
        )
        return [
            LinhaFluxo(
                mes=r["month"],
                tipo=r["type"],
                categoria_id=r["category_id"],
                parcela_id=r["debt_installment_id"],
                centavos=centavos(r["amount"]) or 0,
            )
            for r in linhas
        ]

    def listar_categorias(self) -> dict[str, Categoria]:
        linhas = self._buscar_tudo("categories?select=id,name,color,monthly_budget")
        return {
            c["id"]: Categoria(
                id=c["id"],
                nome=c["name"],
                teto_mensal_centavos=centavos(c.get("monthly_budget")),
            )
            for c in linhas
        }
