"""Servidor local da função Python, só para desenvolvimento.

Uso (em um segundo terminal, na pasta do projeto):  python3 dev_api.py
Lê as variáveis de .env.local (ou .env) e serve api/summary.py em http://127.0.0.1:8000.
O Next.js (npm run dev) encaminha /api/summary para ele.
Na Vercel este arquivo não é usado.
"""
import os
import sys
from http.server import HTTPServer

ROOT = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(ROOT, "api"))


def carregar_env(caminho):
    if not os.path.exists(caminho):
        return
    with open(caminho, encoding="utf-8") as f:
        for linha in f:
            linha = linha.strip()
            if not linha or linha.startswith("#") or "=" not in linha:
                continue
            chave, valor = linha.split("=", 1)
            os.environ.setdefault(chave.strip(), valor.strip().strip('"').strip("'"))


for nome in (".env.local", ".env"):
    carregar_env(os.path.join(ROOT, nome))

from summary import env, handler  # noqa: E402

if not env("SUPABASE_URL") or not env("SUPABASE_ANON_KEY"):
    print("Atenção: não achei a URL e a chave do Supabase em .env.local")

print("API Python em http://127.0.0.1:8000  (Ctrl+C para parar)")
HTTPServer(("127.0.0.1", 8000), handler).serve_forever()
