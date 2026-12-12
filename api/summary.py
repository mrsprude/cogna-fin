"""Resumo financeiro (mês, semestre ou ano) calculado em Python.

GET /api/summary?period=month|semester|year&year=2026&month=12&semester=2
Header: Authorization: Bearer <access_token do Supabase>

A função repassa o token do usuário ao Supabase (PostgREST), então as regras de
RLS continuam valendo: cada pessoa só enxerga os dados do próprio espaço.
Usa apenas a biblioteca padrão do Python.
"""
import json
import os
import urllib.error
import urllib.request
from collections import defaultdict
from datetime import date
from decimal import Decimal
from http.server import BaseHTTPRequestHandler
from urllib.parse import parse_qs, quote, urlparse

PAGE = 1000


def env(name):
    """Aceita SUPABASE_URL/SUPABASE_ANON_KEY ou as versões NEXT_PUBLIC_ delas."""
    return os.environ.get(name) or os.environ.get("NEXT_PUBLIC_" + name) or ""
MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"]


def periodo(q):
    """Devolve (primeiro dia, primeiro dia depois do período, lista de meses)."""
    kind = q.get("period", ["month"])[0]
    year = int(q.get("year", [date.today().year])[0])
    if kind == "year":
        first, count = 1, 12
    elif kind == "semester":
        sem = int(q.get("semester", [1 if date.today().month <= 6 else 2])[0])
        first, count = (1, 6) if sem == 1 else (7, 6)
    else:
        first, count = int(q.get("month", [date.today().month])[0]), 1
    if not 1 <= first <= 12:
        raise ValueError("mês inválido")
    months = [date(year, first + i, 1) for i in range(count)]
    end = date(year + 1, 1, 1) if first + count > 12 else date(year, first + count, 1)
    return kind, months[0], end, months


def fetch_all(path, token):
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


def build_summary(token, query):
    kind, start, end, months = periodo(query)

    flow = fetch_all(
        "monthly_cashflow?select=month,type,category_id,debt_installment_id,amount"
        f"&month=gte.{start.isoformat()}&month=lt.{end.isoformat()}",
        token,
    )
    cats = {c["id"]: c for c in fetch_all("categories?select=id,name,color,monthly_budget", token)}

    income = expense = debt_total = Decimal(0)
    by_month = {m.isoformat(): {"income": Decimal(0), "expense": Decimal(0)} for m in months}
    by_cat = defaultdict(Decimal)

    for r in flow:
        amount = r["amount"]
        slot = by_month.setdefault(r["month"], {"income": Decimal(0), "expense": Decimal(0)})
        if r["type"] == "income":
            income += amount
            slot["income"] += amount
        else:
            expense += amount
            slot["expense"] += amount
            if r["debt_installment_id"]:
                debt_total += amount
                by_cat["__dividas__"] += amount
            else:
                by_cat[r["category_id"] or "__sem__"] += amount

    categories = []
    for cid, total in by_cat.items():
        if cid == "__dividas__":
            name, budget = "Dívidas (parcelas)", None
        elif cid == "__sem__":
            name, budget = "Sem categoria", None
        else:
            c = cats.get(cid, {})
            name, budget = c.get("name", "Categoria removida"), c.get("monthly_budget")
        categories.append(
            {
                "name": name,
                "total": float(total),
                # O teto é mensal; no semestre/ano comparamos com teto x nº de meses.
                "budget": float(budget * len(months)) if budget is not None else None,
            }
        )
    categories.sort(key=lambda c: c["total"], reverse=True)

    return {
        "period": kind,
        "start": start.isoformat(),
        "end": end.isoformat(),
        "income": float(income),
        "expense": float(expense),
        "balance": float(income - expense),
        "debt_installments": float(debt_total),
        "by_month": [
            {
                "month": k,
                "label": MESES[int(k[5:7]) - 1],
                "income": float(v["income"]),
                "expense": float(v["expense"]),
                "balance": float(v["income"] - v["expense"]),
            }
            for k, v in sorted(by_month.items())
        ],
        "by_category": categories,
    }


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
