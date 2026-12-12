"""Resumo financeiro (mês, semestre ou ano) — handler HTTP da Vercel.

GET /api/summary?period=month|semester|year&year=2026&month=12&semester=2
Header: Authorization: Bearer <access_token do Supabase>

Este arquivo só cuida do HTTP: lê a requisição, chama o caso de uso e devolve
JSON. O cálculo fica em backend/domain/resumo.py e o acesso ao banco em
backend/infrastructure/supabase_repo.py.

A função repassa o token do usuário ao Supabase (PostgREST), então as regras de
RLS continuam valendo: cada pessoa só enxerga os dados do próprio espaço.
Usa apenas a biblioteca padrão do Python.
"""
from __future__ import annotations

import json
import os
import sys
import urllib.error
from datetime import date
from http.server import BaseHTTPRequestHandler
from typing import Any
from urllib.parse import parse_qs, urlparse

# Permite importar a pasta backend/ (na raiz do projeto) a partir de api/.
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.application.gerar_resumo import gerar_resumo  # noqa: E402
from backend.domain.resumo import Periodo, Resumo, calcular_periodo  # noqa: E402
from backend.infrastructure.supabase_repo import SupabaseFluxoRepository  # noqa: E402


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


def reais(valor: int) -> float:
    return valor / 100


def resumo_para_json(r: Resumo) -> dict[str, Any]:
    """Formato devolvido ao front (valores em reais)."""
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
    repo = SupabaseFluxoRepository(env("SUPABASE_URL"), env("SUPABASE_ANON_KEY"), token)
    return resumo_para_json(gerar_resumo(repo, periodo))


class handler(BaseHTTPRequestHandler):
    def _send(self, status: int, body: dict[str, Any]) -> None:
        data = json.dumps(body).encode()
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self) -> None:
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
