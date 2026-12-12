"""Resumo financeiro (mês, semestre ou ano) calculado em Python.

GET /api/summary?period=month|semester|year&year=2026&month=12&semester=2
Header: Authorization: Bearer <access_token do Supabase>

A função repassa o token do usuário ao Supabase (PostgREST), então as regras de
RLS continuam valendo: cada pessoa só enxerga os dados do próprio espaço.
Usa apenas a biblioteca padrão do Python.
"""
from __future__ import annotations

import json
import os
import sys
import urllib.error
import urllib.request
from datetime import date
from decimal import Decimal
from http.server import BaseHTTPRequestHandler
from typing import Any
from urllib.parse import parse_qs, urlparse

# Permite importar a pasta backend/ (na raiz do projeto) a partir de api/.
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.domain.resumo import (  # noqa: E402
    Categoria,
    LinhaFluxo,
    Periodo,
    Resumo,
    calcular_periodo,
    calcular_resumo,
)

PAGE = 1000


def env(name: str) -> str:
    """Aceita SUPABASE_URL/SUPABASE_ANON_KEY ou as versões NEXT_PUBLIC_ delas."""
    return os.environ.get(name) or os.environ.get("NEXT_PUBLIC_" + name) or ""


def periodo_da_query(q: dict[str, list[str]]) -> Periodo:
    """Lê period/year/month/semester da URL (com os padrões de hoje)."""
    hoje = date.today()
    tipo = q.get("period", ["month"])[0]
    ano = int(q.get("year", [str(hoje.year)])[0])
    mes = semestre = 0
    if tipo == "semester":
        semestre = int(q.get("semester", ["1" if hoje.month <= 6 else "2"])[0])
    elif tipo != "year":
        mes = int(q.get("month", [str(hoje.month)])[0])
    return calcular_periodo(tipo, ano, mes, semestre)


def fetch_all(path: str, token: str) -> list[dict[str, Any]]:
    base = env("SUPABASE_URL").rstrip("/")
    key = env("SUPABASE_ANON_KEY")
    rows, offset = [], 0
    while True:
        req = urllib.request.Request(
            f"{base}/rest/v1/{path}",
            headers={
                "apikey": key,
                "Authorization": f"Bearer {token}",
                "Range-Unit": "items",
                "Range": f"{offset}-{offset + PAGE - 1}",
            },
        )
        with urllib.request.urlopen(req, timeout=15) as resp:
            chunk = json.loads(resp.read(), parse_float=Decimal)
        rows.extend(chunk)
        if len(chunk) < PAGE:
            return rows
        offset += PAGE


def centavos(valor: Decimal | int | float | None) -> int | None:
    """Converte o valor do banco (reais, numeric(12,2)) para centavos."""
    if valor is None:
        return None
    return int((Decimal(str(valor)) * 100).to_integral_value())


def reais(valor: int) -> float:
    return valor / 100


def resumo_para_json(r: Resumo) -> dict[str, Any]:
    """Formato devolvido ao front (valores em reais), igual ao de antes."""
    return {
        "period": r.periodo.tipo,
        "start": r.periodo.inicio.isoformat(),
        "end": r.periodo.fim.isoformat(),
        "income": reais(r.receitas),
        "expense": reais(r.despesas),
        "balance": reais(r.saldo),
        "debt_installments": reais(r.parcelas_dividas),
        "by_month": [
            {
                "month": m.mes,
                "label": m.rotulo,
                "income": reais(m.receitas),
                "expense": reais(m.despesas),
                "balance": reais(m.saldo),
            }
            for m in r.por_mes
        ],
        "by_category": [
            {"name": c.nome, "total": reais(c.total), "budget": reais(c.teto) if c.teto is not None else None}
            for c in r.por_categoria
        ],
    }


def build_summary(token: str, query: dict[str, list[str]]) -> dict[str, Any]:
    periodo = periodo_da_query(query)

    flow = fetch_all(
        "monthly_cashflow?select=month,type,category_id,debt_installment_id,amount"
        f"&month=gte.{periodo.inicio.isoformat()}&month=lt.{periodo.fim.isoformat()}",
        token,
    )
    linhas = [
        LinhaFluxo(
            mes=r["month"],
            tipo=r["type"],
            categoria_id=r["category_id"],
            parcela_id=r["debt_installment_id"],
            centavos=centavos(r["amount"]) or 0,
        )
        for r in flow
    ]
    categorias = {
        c["id"]: Categoria(id=c["id"], nome=c["name"], teto_mensal_centavos=centavos(c.get("monthly_budget")))
        for c in fetch_all("categories?select=id,name,color,monthly_budget", token)
    }
    return resumo_para_json(calcular_resumo(periodo, linhas, categorias))


class handler(BaseHTTPRequestHandler):
    def _send(self, status, body):
        data = json.dumps(body).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        auth = self.headers.get("Authorization", "")
        if not auth.startswith("Bearer "):
            return self._send(401, {"error": "Não autenticado"})
        if not env("SUPABASE_URL") or not env("SUPABASE_ANON_KEY"):
            return self._send(500, {"error": "Variáveis SUPABASE_URL e SUPABASE_ANON_KEY ausentes"})
        try:
            query = parse_qs(urlparse(self.path).query)
            return self._send(200, build_summary(auth[7:], query))
        except ValueError as e:
            return self._send(400, {"error": str(e)})
        except urllib.error.HTTPError as e:
            status = 401 if e.code in (401, 403) else 502
            return self._send(status, {"error": "Falha ao consultar o banco"})
        except Exception:
            return self._send(500, {"error": "Erro interno"})
